// import JSEncrypt from 'jsencrypt';
import {JSEncrypt} from 'encryptlong';
// 密钥对生成 http://web.chacuo.net/netrsakeypair

const publicKey =
  'MIGfMA0GCSqGSIb3DQEBAQUAA4GNADCBiQKBgQCpOZjV6xL0u30UoAJF6Rt3JfT8QssPEDuIJiT4CwFIaZYfeYDs21sQ1e3G3/YvwkSv00A/5QbsPyMDyTVqqG9g4M5/RQHJux0fNn2PlPhU7c+5FXhpuiruDPaCRWmkJkP0iGxXfhYRO5Ocxt8TthdGCS4GclAlwWgkTjrEeS6G/QIDAQAB';

const privateKey =
  'MIICeAIBADANBgkqhkiG9w0BAQEFAASCAmIwggJeAgEAAoGBAKk5mNXrEvS7fRSgAkXpG3cl9PxCyw8QO4gmJPgLAUhplh95gOzbWxDV7cbf9i/CRK/TQD/lBuw/IwPJNWqob2Dgzn9FAcm7HR82fY+U+FTtz7kVeGm6Ku4M9oJFaaQmQ/SIbFd+FhE7k5zG3xO2F0YJLgZyUCXBaCROOsR5Lob9AgMBAAECgYEAlReVvALcNJpq3R0MY6O4+wSKDyaZ2K+og493ysGHY9EC3sAiAoxQc0jHsQvozrMN6Qrp9GFH9CS8KL3BPjMfzH9WHicTMjH7kBNQ67WKnuZc89LENT45/QSgCZUkJHpwkdLTvM/3rXi00SedDzSJDn5378EigFiA/AfqSLyHSVECQQDdHpbbkuHiUL9gv9sA/xp4rYotHA9a3CuLJiv1brtgBykjUVQRr+xOMNKxZRCybLd4lSd6bKOn70Jq9omZRQqnAkEAw+tdmOcoqXBgH6ecv9tFxJXkbFwazOlNlqpEzZZPn7+jx0KQM9vTPVvvgIx6kwzGm8bme6pBDZoPw2wqYv0puwJBALF13FLqphjQ/1bxgx1gn2kctdmQPI6KRvQNNZhrPzxJYu2yVss/KmJycpXma6kW8YR4CFALoqijr+VSaYo1y98CQQCXHdZl9/bfKrSZ9fjr6z/XMB6ujiSF5XZZPiAvyz7DY1f6fBcqSOaYr27+4lwxTGttAHAK9vmSekCqZaYUEF29AkB0/0Y+Zha+UacPF0Ohb8cQyTI92u97RkxVmZWEfRHyX+PhaJz3jlKaKw8tMkkcz89j+mA2jWhKe1pv3XwUBaY6';

// 加密
export const encrypt = (txt: string) => {
  const encryptor = new JSEncrypt();
  encryptor.setPublicKey(publicKey); // 设置公钥
  return encryptor.encryptLong(txt); // 对数据进行加密
};

// 解密
export const decrypt = (txt: string) => {
  const encryptor = new JSEncrypt();
  encryptor.setPrivateKey(privateKey); // 设置私钥
  return encryptor.decryptLong(txt); // 对数据进行解密
};
