const admin = require("firebase-admin");



const serviceAccount = {
  type: "service_account",
  project_id: "codeastra-8bee9",
  private_key_id: "c4e5281340529fdb2a14de367ecdb3cc753ae538",
  private_key: "-----BEGIN PRIVATE KEY-----\nMIIEvQIBADANBgkqhkiG9w0BAQEFAASCBKcwggSjAgEAAoIBAQCLeFh7OAjA/Zxy\ne1WTSTx3E18VmZEQcjN2a2kASpMMtWKxVYQ42xq9GSN4YOU5K2DwGdxy6oGdAKCy\nmWuJdQ93MhLmO5MHEx0S7LIfrmickIai6xgAyV7AHzEZigk3wFX9m+YzSWiTovuJ\nIJdoRDRI4ivZASnMOe1tCmAbZjscMq03jXMTPHgwl5xXdHLxr9NhJ7Wc+/tr7pN0\nB6e80gm/TJxLGALdvCnXSd3Ssc/MA1eGBRZYcswnuWkfxEGT3H9bZBofvNWDzY5e\nN2TE4v/X3PEhib2UYu7mcLrP4/u38rkBgikjiKVmVvc7Vg51b7+0a7O/TZZhauFa\nshR7PrlLAgMBAAECggEAFgUDGzkmkKm5yI1WXnGinT4ute9P6uPM4jZlFomvm8ML\neOoCfSOCnjZY1kmeBx+lJ2M93drOaeZOeMQmKUaVEYGTYEwpk2VeIr3CBaR4mbdr\nuk8ZtA4W6ohCLUEQ4X95VBgICTLe0uhZhDXkEa8q/hLPT2ySl87RgHSx5cGHNZVC\n83sKeHW31o1Qjh33OwpA9TfotBM4Int7OZGQ3NH2NoGgzzqoN4RtpoAX9yci0N37\nivQfNz72mT9YEol5ryYydA8n25UDqzc4Ipk3zOHEHHHT9wHIzmIJkCi7RPzQIq1Y\nJkrO1lRdTZ5P/ReFvdVPFmz/cjIX0vqUjUg67yF7YQKBgQDEkM4JcYnh9g2n9rbf\nmtVL6Xu0IwGuPdcxBhY3J1GKgknxGEuI7KU177ErjIPQoUYLi/BGRsVe7g5Hbisy\nu7jjr7Lq91IYh4WeEXYUosZDLfLwk2fSvAIocU1eanx8kcjvdgVYKBOgNRdzvPII\nKoAVYqfHzoKth+YV037Vd4p32wKBgQC1pA0TyoQwb4GwNFdozvx5ehM6p4dY8ItH\n4XEFWEu/VPbPTL2x1BOiHHNZmDhKO4TmnNbIHjE0HeKeax7hDp9smyZWTizz2zqr\nJuRWSpmbeu54Ydn5SkRS6Phsgn+K1vQzmIcBsd7468iXU4zzevueDd9jSeXm6waT\nXk7T2ah3UQKBgB/EAvf1uEGjANv2++Cw5e1powseaSQebEtI34g0O3I10fs7YOGU\n1LIdtTUDdT3fAjHVgJPq1fScZgRXInYFbkClYTWlmEfMhuRfkASPtZifsVX9jFa6\n+WJNxSIP9WQwLxe7q+tuNpW6XrreewKk06QhGFoq3mVqw90dG68lrWPnAoGAIARq\nybJI2sDM+2I+hhr2JfN+sDgXg3XjFyiF44tMzs0LND8ysMXRMCITsxdB1NPo+T1s\nHpoz0hvydjorl0Acmeg/ObdN9S4PiVuxpARCT0W8Azw8T9TndjXalEXsdWyuXunj\n4kiYJQhqs0Hm9oQXFiUb20SLYcjLv+4/ttgG+gECgYEAuKRi6r+UjIHKz/6rWIm3\nLfAJsz942vSjvCoetrS6DMqVIvl0ZQu5GOB2xdlCRd5F/Wp68tog9AarJG0mLr9w\n7MSHsbI7S2+JDphWMaOM+paSAgCCI4SEIiWAaA7JqDPx8OJhfxXTQ1qF/8fRn/QY\n4MVQaw80AFmRweYa/i26m54=\n-----END PRIVATE KEY-----\n",
  client_email: "firebase-adminsdk-fbsvc@codeastra-8bee9.iam.gserviceaccount.com",
  client_id: "114413445024270769012",
  auth_uri: "https://accounts.google.com/o/oauth2/auth",
  token_uri: "https://oauth2.googleapis.com/token",
  auth_provider_x509_cert_url: "https://www.googleapis.com/oauth2/v1/certs",
  client_x509_cert_url: "https://www.googleapis.com/robot/v1/metadata/x509/firebase-adminsdk-fbsvc%40codeastra-8bee9.iam.gserviceaccount.com",
  universe_domain: "googleapis.com"
}

admin.initializeApp({
    credential: admin.credential.cert(serviceAccount),
    databaseURL:"https://codeastra-8bee9-default-rtdb.asia-southeast1.firebasedatabase.app/"
})

module.exports = admin;
