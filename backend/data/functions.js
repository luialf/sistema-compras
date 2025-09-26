const CryptoJS = require('crypto-js');

const secretKey = 'MIUMGEDUGTANALISISIIAARON';

const encrypt = (text) => {

    const encrypted = CryptoJS.AES.encrypt(text, secretKey).toString();
    return encrypted;

};

const decrypt = (encryptedText) => {
    const bytes = CryptoJS.AES.decrypt(encryptedText, secretKey);
    const decrypted = bytes.toString(CryptoJS.enc.Utf8);
    return decrypted;
};
  
module.exports = { encrypt, decrypt };