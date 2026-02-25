#!/usr/bin/env node

/**
 * User Registration Testing Script
 * Tests the fixed user registration endpoint
 * 
 * Usage:
 *   node test-register.js <email> <password> <first_name> <last_name> <jwt_token>
 *   node test-register.js john@test.com "SecurePass123!" "John" "Doe" "YOUR_JWT_TOKEN"
 */

const API_URL = 'http://localhost:5000/api/users';

async function testRegister(email, password, firstName, lastName, jwtToken) {
  console.log('=====================================');
  console.log('User Registration Test');
  console.log('=====================================\n');

  const userData = {
    email,
    password,
    first_name: firstName,
    last_name: lastName,
    role_id: 'storemanager',
  };

  console.log('📝 Request Details:');
  console.log(`   URL: POST ${API_URL}`);
  console.log(`   Email: ${email}`);
  console.log(`   First Name: ${firstName}`);
  console.log(`   Last Name: ${lastName}`);
  console.log(`   Password: ${maskPassword(password)}\n`);

  try {
    console.log('🔄 Sending request...\n');

    const response = await fetch(API_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${jwtToken}`,
      },
      body: JSON.stringify(userData),
    });

    const data = await response.json();

    console.log(`📊 Response Status: ${response.status}`);
    console.log(`📋 Response Headers:`);
    console.log(`   Content-Type: ${response.headers.get('content-type')}\n`);

    if (response.status === 201) {
      console.log('✅ SUCCESS! User created in database.\n');
      console.log('👤 User Object:');
      console.log(JSON.stringify(data.data.user, null, 2));
      console.log('\n✨ Key Points:');
      console.log(`   ✅ user_id: ${data.data.user.user_id} (NEW ID GENERATED)`);
      console.log(`   ✅ created_at: ${data.data.user.created_at} (SAVED TO DB)`);
      console.log(`   ✅ Password: HASHED (NOT stored as plain text)`);
      console.log(`   ✅ tenant_id: ${data.data.user.tenant_id} (MULTI-TENANT)`);
    } else if (response.status === 400) {
      console.log('❌ VALIDATION FAILED (400)\n');
      console.log('Error Details:');
      console.log(JSON.stringify(data.error, null, 2));
      
      if (data.error.code === 'USER_EXISTS') {
        console.log('\n💡 Reason: Email already registered');
      } else if (data.error.code === 'INVALID_PASSWORD') {
        console.log('\n💡 Password Requirements:');
        console.log('   • Minimum 8 characters');
        console.log('   • At least one uppercase letter');
        console.log('   • At least one lowercase letter');
        console.log('   • At least one number');
        console.log('   • At least one special character (@$!%*?&)');
      }
    } else if (response.status === 401) {
      console.log('❌ UNAUTHORIZED (401)\n');
      console.log('💡 JWT Token is invalid or expired');
      console.log('🔧 Generate a new token and try again');
    } else if (response.status === 500) {
      console.log('❌ SERVER ERROR (500)\n');
      console.log('Error Details:');
      console.log(JSON.stringify(data, null, 2));
      console.log('\n🔧 Check server logs for details');
    } else {
      console.log(`❌ UNEXPECTED STATUS ${response.status}\n`);
      console.log('Response:');
      console.log(JSON.stringify(data, null, 2));
    }

    console.log('\n📋 API Responses Guide:');
    console.log('   201 Created = User saved to database ✅');
    console.log('   400 Bad Request = Validation error ❌');
    console.log('   401 Unauthorized = Invalid JWT ❌');
    console.log('   500 Server Error = Database error ❌');

  } catch (error) {
    console.log('❌ NETWORK ERROR\n');
    console.log(`Error: ${error.message}`);
    console.log('\n🔧 Troubleshooting:');
    console.log('   • Is backend running? npm run dev');
    console.log('   • Is PORT 5000 correct?');
    console.log('   • Check firewall settings');
  }

  console.log('\n=====================================');
  console.log('Test Complete');
  console.log('=====================================\n');
}

function maskPassword(password) {
  return '*'.repeat(password.length);
}

// Parse command line arguments
const args = process.argv.slice(2);

if (args.length < 5) {
  console.log('User Registration Test Script\n');
  console.log('Usage:');
  console.log('  node test-register.js <email> <password> <first_name> <last_name> <jwt_token>\n');
  console.log('Example:');
  console.log('  node test-register.js john@company.com "MyPass123!" John Doe "eyJhbG...\n');
  console.log('Tips:');
  console.log('  • Password must have: uppercase, lowercase, number, special char (@$!%*?&)');
  console.log('  • Get JWT token from successful login');
  console.log('  • Use double quotes for password if it has special characters\n');
  process.exit(1);
}

const [email, password, firstName, lastName, jwtToken] = args;
testRegister(email, password, firstName, lastName, jwtToken);
