const { getPool } = require('../config/dbConfig');
const XLSXChart = require ("xlsx-chart");

const reporteMaestroExcel = async (fechaInicial, fechaFinal, res) => {
  let connection;

  try {
    const pool = await getPool();
    connection = await pool.getConnection();

    const resultadoProveedor = await connection.execute(
      `SELECT 
            P.NOMBRE_PROV AS PROVEEDOR, 
            COUNT(SC.ID_SOLC) AS TOTAL_SOLICITUDES,
            SUM(DSC.CANTIDAD_COM) AS CANTIDAD_TOTAL_PRODUCTOS
        FROM 
            SOLICITUD_COMPRA SC
            INNER JOIN DETALLE_SOLICITUD_COMPRA DSC ON SC.ID_SOLC = DSC.ID_SOLC
            INNER JOIN PROVEEDOR P ON SC.ID_PROV = P.ID_PROV
        WHERE 
            SC.FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        GROUP BY 
            P.NOMBRE_PROV
        ORDER BY 
            TOTAL_SOLICITUDES DESC`
    );

    const resultadoEstatus = await connection.execute(
      `SELECT 
          EC.NOMBRE_ESCO AS ESTATUS_COTIZACION, 
          COUNT(C.ID_COT) AS TOTAL_COTIZACIONES
      FROM 
          COTIZACION C
          INNER JOIN ESTATUS_COTIZACION EC ON C.ID_ESCO = EC.ID_ESCO
      WHERE 
          C.FECHA_COT BETWEEN '${fechaInicial}' AND '${fechaFinal}'
      GROUP BY 
          EC.NOMBRE_ESCO
      ORDER BY 
          TOTAL_COTIZACIONES DESC`
    );

    const resultadoProducto = await connection.execute(
      `SELECT 
            P.NOMBRE_PROV AS PROVEEDOR,
            PROD.NOMBRE_PROD AS PRODUCTO,
            SUM(DCOT.CANTIDAD_DCOT * DCOT.PRECIO_DCOT) AS GASTO_TOTAL
        FROM 
            ORDEN_COMPRA OC
            INNER JOIN COTIZACION C ON OC.ID_COT = C.ID_COT
            INNER JOIN PROVEEDOR P ON C.ID_PROV = P.ID_PROV
            INNER JOIN DETALLE_COTIZACION DCOT ON C.ID_COT = DCOT.ID_COT
            INNER JOIN PRODUCTO PROD ON DCOT.ID_PROD = PROD.ID_PROD
        WHERE 
            OC.FECHA_ODCOM BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        GROUP BY 
            P.NOMBRE_PROV, PROD.NOMBRE_PROD
        ORDER BY 
            GASTO_TOTAL DESC`
    );

    const resultadoAnalisisCompra = await connection.execute(
        `SELECT 
            A.NOMBRE_ARE AS AREA,
            ESS.NOMBRE_ESSOL AS ESTATUS_SOLICITUD,
            COUNT(SC.ID_SOLC) AS TOTAL_SOLICITUDES,
            SUM(DCOM.CANTIDAD_COM * PROD.CANTIDAD) AS TOTAL_PRODUCTOS_SOLICITADOS
        FROM 
            SOLICITUD_COMPRA SC
            INNER JOIN DETALLE_SOLICITUD_COMPRA DCOM ON SC.ID_SOLC = DCOM.ID_SOLC
            INNER JOIN PRODUCTO PROD ON DCOM.ID_PROD = PROD.ID_PROD
            INNER JOIN PUESTO PUE ON SC.SOLICITANTE = PUE.ID_PUE
            INNER JOIN AREA A ON PUE.ID_ARE = A.ID_ARE
            INNER JOIN ESTATUS_SOLICITUD ESS ON SC.ID_ESSOL = ESS.ID_ESSOL
        WHERE 
            SC.FECHA_SOLC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        GROUP BY 
            A.NOMBRE_ARE, ESS.NOMBRE_ESSOL
        ORDER BY 
            TOTAL_SOLICITUDES DESC`
    );

    const resultadoComparaciongastos = await connection.execute(
        `SELECT 
            P.NOMBRE_PROV AS PROVEEDOR,
            F.ID_FAC AS NUMERO_FACTURA,
            SUM(DF.PRECIO_U_DETF * DF.CANTIDAD_DETF) AS GASTO_TOTAL_FACTURA,
            COUNT(DF.ID_PROD) AS TOTAL_PRODUCTOS_FACTURADOS
        FROM 
            FACTURA F
            INNER JOIN DETALLE_FACTURA DF ON F.ID_FAC = DF.ID_FAC
            INNER JOIN PROVEEDOR P ON F.ID_PROV = P.ID_PROV
        WHERE 
            F.FECHA_EMI_FAC BETWEEN '${fechaInicial}' AND '${fechaFinal}'
        GROUP BY 
            P.NOMBRE_PROV, F.ID_FAC
        ORDER BY 
            GASTO_TOTAL_FACTURA DESC`
    );

    let xlsxChart = new XLSXChart ();

    const datosTotalProveedor = resultadoProveedor.rows.map(row => ({
        PROVEEDOR: row[0],
        TOTAL_SOLICITUDES: row[1],
        CANTIDAD_TOTAL_PRODUCTOS: row[2]
    }));
    
    const datosEstatusCot = resultadoEstatus.rows.map(row => ({
        ESTATUS_COTIZACION: row[0],
        TOTAL_COTIZACIONES: row[1]
    }));
    
    const datosTotalProducto = resultadoProducto.rows.map(row => ({
        PROVEEDOR: row[0],
        PRODUCTO: row[1],
        GASTO_TOTAL: row[2]
    }));

    const datosAnalisisCompra = resultadoAnalisisCompra.rows.map(row => ({
        AREA: row[0],
        ESTATUS_SOLICITUD: row[1],
        TOTAL_SOLICITUDES: row[2],
        TOTAL_PRODUCTOS_SOLICITADOS: row[3]
    }));

    const datosComparaciongastos = resultadoComparaciongastos.rows.map(row => ({
        PROVEEDOR: row[0],
        NUMERO_FACTURA: row[1],
        GASTO_TOTAL_FACTURA: row[2],
        TOTAL_PRODUCTOS_FACTURADOS: row[3]
    }));
    
    let opts = {
        charts: []
    };
    
    // Gráfico 1: Total de Solicitudes por Proveedor
    let chart1 = {
        chart: "column",
        titles: datosTotalProveedor.map(row => row.PROVEEDOR),
        fields: ["TOTAL_SOLICITUDES", "CANTIDAD_TOTAL_PRODUCTOS"],
        data: {},
        chartTitle: "Total de Solicitudes por Proveedor"
    };
    
    datosTotalProveedor.forEach(row => {
        chart1.data[row.PROVEEDOR] = {
            "TOTAL_SOLICITUDES": row.TOTAL_SOLICITUDES,
            "CANTIDAD_TOTAL_PRODUCTOS": row.CANTIDAD_TOTAL_PRODUCTOS
        };
    });
    opts.charts.push(chart1);
    
    // Gráfico 2: Total de Cotizaciones por Estatus
    let chart2 = {
        chart: "column",
        titles: datosEstatusCot.map(row => row.ESTATUS_COTIZACION),
        fields: ["TOTAL_COTIZACIONES"],
        data: {},
        chartTitle: "Total de Cotizaciones por Estatus"
    };
    
    datosEstatusCot.forEach(row => {
        chart2.data[row.ESTATUS_COTIZACION] = {
            "TOTAL_COTIZACIONES": row.TOTAL_COTIZACIONES
        };
    });
    opts.charts.push(chart2);
    
    // Gráfico 3: Gasto Total por Producto y Proveedor
    let chart3 = {
        chart: "column",
        titles: datosTotalProducto.map(row => `${row.PROVEEDOR} - ${row.PRODUCTO}`),
        fields: ["GASTO_TOTAL"],
        data: {},
        chartTitle: "Gasto Total por Producto y Proveedor"
    };
    
    datosTotalProducto.forEach(row => {
        chart3.data[`${row.PROVEEDOR} - ${row.PRODUCTO}`] = {
            "GASTO_TOTAL": row.GASTO_TOTAL
        };
    });
    opts.charts.push(chart3);

    // Gráfico 4: Análisis de Compras por Departamento y Estatus de Solicitud
    let chart4 = {
        chart: "column",
        titles: datosAnalisisCompra.map(row => `${row.AREA} - ${row.ESTATUS_SOLICITUD}`),
        fields: ["TOTAL_SOLICITUDES", "TOTAL_PRODUCTOS_SOLICITADOS"],
        data: {},
        chartTitle: "Análisis de Compras por Departamento"
    };
    
    datosAnalisisCompra.forEach(row => {
        chart4.data[`${row.AREA} - ${row.ESTATUS_SOLICITUD}`] = {
            "TOTAL_SOLICITUDES": row.TOTAL_SOLICITUDES,
            "TOTAL_PRODUCTOS_SOLICITADOS": row.TOTAL_PRODUCTOS_SOLICITADOS
        };
    });
    opts.charts.push(chart4);

    // Gráfico 5: Comparación de Gastos por Proveedor con Detalle de Facturas
    let chart5 = {
        chart: "column",
        titles: datosComparaciongastos.map(row => `${row.PROVEEDOR} - Factura ${row.NUMERO_FACTURA}`),
        fields: ["GASTO_TOTAL_FACTURA", "TOTAL_PRODUCTOS_FACTURADOS"],
        data: {},
        chartTitle: "Comparación de Gastos por Proveedor"
    };
    
    datosComparaciongastos.forEach(row => {
        chart5.data[`${row.PROVEEDOR} - Factura ${row.NUMERO_FACTURA}`] = {
            "GASTO_TOTAL_FACTURA": row.GASTO_TOTAL_FACTURA,
            "TOTAL_PRODUCTOS_FACTURADOS": row.TOTAL_PRODUCTOS_FACTURADOS
        };
    });
    opts.charts.push(chart5);

    xlsxChart.generate (opts, function (err, data) {
      res.set ({
        "Content-Type": "application/vnd.ms-excel",
        "Content-Disposition": "attachment; filename=chart.xlsx",
        "Content-Length": data.length
      });
      res.status (200).send (data);
    });

    return true;
  } catch (err) {
    console.error(err);
    if (connection) {
      await connection.rollback();
    }
    return false;
  } finally {
    if (connection) {
      await connection.close();
    }
  }
};

module.exports = { reporteMaestroExcel };