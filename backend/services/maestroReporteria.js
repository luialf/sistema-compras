// backend/services/maestroReporteria.js
const { getPool } = require('../config/dbConfig');
const XLSXChart = require('xlsx-chart');

const reporteMaestroExcel = async (fechaInicial, fechaFinal, res) => {
  let cn;
  try {
    const pool = await getPool();
    cn = await pool.getConnection();

    // Acepta strings 'YYYY-MM-DD' o Date; bindeamos como Date
    const fini = new Date(fechaInicial);
    const ffin = new Date(fechaFinal);

    // 1) Total de solicitudes por proveedor
    const resultadoProveedor = await cn.execute(
      `
      SELECT 
        p.NOMBRE_PROV AS PROVEEDOR,
        COUNT(sc.ID_SOLC) AS TOTAL_SOLICITUDES,
        SUM(dsc.CANTIDAD_COM) AS CANTIDAD_TOTAL_PRODUCTOS
      FROM SOLICITUD_COMPRA sc
      JOIN DETALLE_SOLICITUD_COMPRA dsc ON dsc.ID_SOLC = sc.ID_SOLC
      JOIN PROVEEDOR p ON p.ID_PROV = sc.ID_PROV
      WHERE TRUNC(sc.FECHA_SOLC) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
      GROUP BY p.NOMBRE_PROV
      ORDER BY TOTAL_SOLICITUDES DESC
      `,
      { fini, ffin }
    );

    // 2) Total de cotizaciones por estatus (según DDL: COTIZACION.ESTATUS_COT es texto)
    const resultadoEstatus = await cn.execute(
      `
      SELECT 
        NVL(c.ESTATUS_COT,'SIN_ESTADO') AS ESTATUS_COTIZACION,
        COUNT(*) AS TOTAL_COTIZACIONES
      FROM COTIZACION c
      WHERE TRUNC(c.FECHA_COT) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
      GROUP BY NVL(c.ESTATUS_COT,'SIN_ESTADO')
      ORDER BY TOTAL_COTIZACIONES DESC
      `,
      { fini, ffin }
    );

    // 3) Gasto total por producto y proveedor (usar FECHA_ACTUAL_ODCOM)
    const resultadoProducto = await cn.execute(
      `
      SELECT 
        p.NOMBRE_PROV AS PROVEEDOR,
        prod.NOMBRE_PROD AS PRODUCTO,
        SUM(dcot.CANTIDAD_DCOT * dcot.PRECIO_DCOT) AS GASTO_TOTAL
      FROM ORDEN_COMPRA oc
      JOIN COTIZACION c   ON c.ID_COT  = oc.ID_COT
      JOIN PROVEEDOR p    ON p.ID_PROV = c.ID_PROV
      JOIN DETALLE_COTIZACION dcot ON dcot.ID_COT = c.ID_COT
      JOIN PRODUCTO prod  ON prod.ID_PROD = dcot.ID_PROD
      WHERE TRUNC(oc.FECHA_ACTUAL_ODCOM) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
      GROUP BY p.NOMBRE_PROV, prod.NOMBRE_PROD
      ORDER BY GASTO_TOTAL DESC
      `,
      { fini, ffin }
    );

    // 4) Análisis por área/estatus (join correcto: SOLICITANTE -> EMPLEADO -> PUESTO -> AREA)
    const resultadoAnalisisCompra = await cn.execute(
      `
      SELECT 
        a.NOMBRE_ARE AS AREA,
        ess.NOMBRE_ESSOL AS ESTATUS_SOLICITUD,
        COUNT(sc.ID_SOLC) AS TOTAL_SOLICITUDES,
        SUM(dcom.CANTIDAD_COM) AS TOTAL_PRODUCTOS_SOLICITADOS
      FROM SOLICITUD_COMPRA sc
      JOIN DETALLE_SOLICITUD_COMPRA dcom ON dcom.ID_SOLC = sc.ID_SOLC
      JOIN EMPLEADO e   ON e.ID_EMP = sc.SOLICITANTE
      JOIN PUESTO   pu  ON pu.ID_PUE = e.ID_PUE
      JOIN AREA     a   ON a.ID_ARE  = pu.ID_ARE
      JOIN ESTATUS_SOLICITUD ess ON ess.ID_ESSOL = sc.ID_ESSOL
      WHERE TRUNC(sc.FECHA_SOLC) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
      GROUP BY a.NOMBRE_ARE, ess.NOMBRE_ESSOL
      ORDER BY TOTAL_SOLICITUDES DESC
      `,
      { fini, ffin }
    );

    // 5) Comparación de gastos por proveedor/factura
    const resultadoComparaciongastos = await cn.execute(
      `
      SELECT 
        p.NOMBRE_PROV AS PROVEEDOR,
        f.ID_FAC AS NUMERO_FACTURA,
        SUM(df.PRECIO_UNITARIO_DETF * df.CANTIDAD_DETF) AS GASTO_TOTAL_FACTURA,
        COUNT(df.ID_PROD) AS TOTAL_PRODUCTOS_FACTURADOS
      FROM FACTURA f
      JOIN DETALLE_FACTURA df ON df.ID_FAC = f.ID_FAC
      JOIN PROVEEDOR p ON p.ID_PROV = f.ID_PROV
      WHERE TRUNC(f.FECHA_EMISION_FAC) BETWEEN TRUNC(:fini) AND TRUNC(:ffin)
      GROUP BY p.NOMBRE_PROV, f.ID_FAC
      ORDER BY GASTO_TOTAL_FACTURA DESC
      `,
      { fini, ffin }
    );

    // ======= Preparar datos para XLSXChart =======
    const datosTotalProveedor = resultadoProveedor.rows.map(r => ({
      PROVEEDOR: r[0], TOTAL_SOLICITUDES: r[1], CANTIDAD_TOTAL_PRODUCTOS: r[2]
    }));
    const datosEstatusCot = resultadoEstatus.rows.map(r => ({
      ESTATUS_COTIZACION: r[0], TOTAL_COTIZACIONES: r[1]
    }));
    const datosTotalProducto = resultadoProducto.rows.map(r => ({
      PROVEEDOR: r[0], PRODUCTO: r[1], GASTO_TOTAL: r[2]
    }));
    const datosAnalisisCompra = resultadoAnalisisCompra.rows.map(r => ({
      AREA: r[0], ESTATUS_SOLICITUD: r[1], TOTAL_SOLICITUDES: r[2], TOTAL_PRODUCTOS_SOLICITADOS: r[3]
    }));
    const datosComparaciongastos = resultadoComparaciongastos.rows.map(r => ({
      PROVEEDOR: r[0], NUMERO_FACTURA: r[1], GASTO_TOTAL_FACTURA: r[2], TOTAL_PRODUCTOS_FACTURADOS: r[3]
    }));

    const opts = { charts: [] };

    // Chart 1
    const chart1 = { chart: 'column', titles: datosTotalProveedor.map(d=>d.PROVEEDOR),
      fields: ['TOTAL_SOLICITUDES','CANTIDAD_TOTAL_PRODUCTOS'], data:{}, chartTitle:'Total de Solicitudes por Proveedor' };
    datosTotalProveedor.forEach(d=>{
      chart1.data[d.PROVEEDOR] = { TOTAL_SOLICITUDES:d.TOTAL_SOLICITUDES, CANTIDAD_TOTAL_PRODUCTOS:d.CANTIDAD_TOTAL_PRODUCTOS };
    });
    opts.charts.push(chart1);

    // Chart 2
    const chart2 = { chart:'column', titles: datosEstatusCot.map(d=>d.ESTATUS_COTIZACION),
      fields:['TOTAL_COTIZACIONES'], data:{}, chartTitle:'Total de Cotizaciones por Estatus' };
    datosEstatusCot.forEach(d=>{
      chart2.data[d.ESTATUS_COTIZACION] = { TOTAL_COTIZACIONES:d.TOTAL_COTIZACIONES };
    });
    opts.charts.push(chart2);

    // Chart 3
    const chart3 = { chart:'column', titles: datosTotalProducto.map(d=>`${d.PROVEEDOR} - ${d.PRODUCTO}`),
      fields:['GASTO_TOTAL'], data:{}, chartTitle:'Gasto Total por Producto y Proveedor' };
    datosTotalProducto.forEach(d=>{
      chart3.data[`${d.PROVEEDOR} - ${d.PRODUCTO}`] = { GASTO_TOTAL:d.GASTO_TOTAL };
    });
    opts.charts.push(chart3);

    // Chart 4
    const chart4 = { chart:'column', titles: datosAnalisisCompra.map(d=>`${d.AREA} - ${d.ESTATUS_SOLICITUD}`),
      fields:['TOTAL_SOLICITUDES','TOTAL_PRODUCTOS_SOLICITADOS'], data:{}, chartTitle:'Análisis de Compras por Departamento' };
    datosAnalisisCompra.forEach(d=>{
      chart4.data[`${d.AREA} - ${d.ESTATUS_SOLICITUD}`] = { TOTAL_SOLICITUDES:d.TOTAL_SOLICITUDES, TOTAL_PRODUCTOS_SOLICITADOS:d.TOTAL_PRODUCTOS_SOLICITADOS };
    });
    opts.charts.push(chart4);

    // Chart 5
    const chart5 = { chart:'column', titles: datosComparaciongastos.map(d=>`${d.PROVEEDOR} - Factura ${d.NUMERO_FACTURA}`),
      fields:['GASTO_TOTAL_FACTURA','TOTAL_PRODUCTOS_FACTURADOS'], data:{}, chartTitle:'Comparación de Gastos por Proveedor' };
    datosComparaciongastos.forEach(d=>{
      chart5.data[`${d.PROVEEDOR} - Factura ${d.NUMERO_FACTURA}`] = { GASTO_TOTAL_FACTURA:d.GASTO_TOTAL_FACTURA, TOTAL_PRODUCTOS_FACTURADOS:d.TOTAL_PRODUCTOS_FACTURADOS };
    });
    opts.charts.push(chart5);

    const xlsxChart = new XLSXChart();
    xlsxChart.generate(opts, (err, data) => {
      if (err) {
        console.error('[xlsxChart] ', err);
        return res.status(500).json({ ok:false, error:String(err) });
      }
      res.set({
        'Content-Type': 'application/vnd.ms-excel',
        'Content-Disposition': 'attachment; filename=chart.xlsx',
        'Content-Length': data.length
      });
      res.status(200).send(data);
    });

    return true;
  } catch (err) {
    console.error('[reporteMaestroExcel]', err);
    if (cn) await cn.rollback().catch(()=>{});
    return false;
  } finally {
    if (cn) await cn.close().catch(()=>{});
  }
};

module.exports = { reporteMaestroExcel };
