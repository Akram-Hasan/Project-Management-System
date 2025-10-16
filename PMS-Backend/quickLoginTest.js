const http = require('http');

const testLogin = () => {
  const postData = JSON.stringify({
    email: 'akram.hasan.mobi@gmail.com',
    password: 'Anwari@68'
  });

  const options = {
    hostname: 'localhost',
    port: 5000,
    path: '/api/auth/login',
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Content-Length': Buffer.byteLength(postData)
    }
  };

  console.log('\n🧪 Testing Login API...');
  console.log('Email: akram.hasan.mobi@gmail.com');
  console.log('Password: Anwari@68\n');

  const req = http.request(options, (res) => {
    let data = '';

    res.on('data', (chunk) => {
      data += chunk;
    });

    res.on('end', () => {
      console.log('Status Code:', res.statusCode);
      
      try {
        const response = JSON.parse(data);
        
        if (res.statusCode === 200) {
          console.log('\n✅ LOGIN SUCCESSFUL!');
          console.log('User:', response.data.user.name);
          console.log('Role:', response.data.user.role);
          console.log('Token:', response.data.token.substring(0, 20) + '...');
        } else {
          console.log('\n❌ LOGIN FAILED!');
          console.log('Response:', JSON.stringify(response, null, 2));
        }
      } catch (e) {
        console.log('Raw Response:', data);
      }
    });
  });

  req.on('error', (error) => {
    console.error('❌ Error:', error.message);
  });

  req.write(postData);
  req.end();
};

testLogin();
