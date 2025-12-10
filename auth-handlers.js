// Authentication Handlers for Phone Number + Password

// Signup Handler
signupForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const phone = signupPhone.value.trim();
    const password = signupPassword.value.trim();

    // Validate phone number
    const phoneDigits = phone.replace(/\D/g, ''); // Remove non-digits
    if (phoneDigits.length < 10) {
        alert('❌ Phone number must be at least 10 digits');
        return;
    }

    const userData = {
        name: signupName.value.trim() || 'User',
        phone: phone,
        email: signupEmail.value.trim() || null,
        password: password,
        city: null,
        state: null,
        pincode: null
    };

    // Show loading state
    const submitBtn = signupForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Creating account...';

    try {
        // Create customer in MySQL database
        const response = await fetch('/api/customers', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });

        const result = await response.json();

        if (response.ok) {
            // Success! Save customer_id and update UI
            const user = {
                customer_id: result.customer_id,
                name: userData.name,
                phone: userData.phone
            };
            setStoredUser(user);
            updateProfileUI();
            closeAuthModal();
            profileMenu.classList.remove('open');
            signupForm.reset();

            alert(`✅ Account created successfully!\nWelcome, ${userData.name}!\nYour customer ID is: ${result.customer_id}`);
        } else {
            // Handle errors from server
            alert(`❌ Signup failed: ${result.error || 'Unknown error'}`);
        }
    } catch (error) {
        console.error('Signup error:', error);
        alert(
            '❌ Could not connect to server.\n\n' +
            'Make sure the backend is running:\n' +
            'Run: npm start'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Login Handler
loginForm.addEventListener('submit', async (e) => {
    e.preventDefault();

    const phone = loginPhone.value.trim();
    const password = loginPassword.value.trim();

    // Show loading state
    const submitBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    submitBtn.disabled = true;
    submitBtn.textContent = 'Logging in...';

    try {
        // Login via MySQL database
        const response = await fetch('/api/customers/login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ phone, password })
        });

        const result = await response.json();

        if (response.ok) {
            // Login successful
            const user = {
                customer_id: result.customer_id,
                name: result.name,
                phone: result.phone,
                order_count: result.order_count,
                order_history: result.order_history
            };
            setStoredUser(user);
            updateProfileUI();
            closeAuthModal();
            profileMenu.classList.remove('open');
            loginForm.reset();

            alert(`✅ Welcome back, ${result.name}!`);
        } else {
            // Login failed
            if (result.error && result.error.includes('Incorrect password')) {
                alert('❌ Incorrect password. Please try again.');
            } else if (result.error && result.error.includes('not found')) {
                alert('❌ Phone number not found.\nPlease sign up first.');
            } else {
                alert(`❌ Login failed: ${result.error || 'Unknown error'}`);
            }
        }
    } catch (error) {
        console.error('Login error:', error);
        alert(
            '❌ Could not connect to server.\n\n' +
            'Make sure the backend is running:\n' +
            'Run: npm start'
        );
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});
