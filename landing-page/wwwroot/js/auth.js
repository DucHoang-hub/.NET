// ============================================
// FREST AUTH PAGES - JavaScript
// ============================================

document.addEventListener('DOMContentLoaded', () => {

    // --- Password Toggle ---
    document.querySelectorAll('.password-toggle').forEach(btn => {
        btn.addEventListener('click', () => {
            const targetId = btn.getAttribute('data-target');
            const input = document.getElementById(targetId);
            const icon = btn.querySelector('i');

            if (input.type === 'password') {
                input.type = 'text';
                icon.classList.remove('fa-eye-slash');
                icon.classList.add('fa-eye');
            } else {
                input.type = 'password';
                icon.classList.remove('fa-eye');
                icon.classList.add('fa-eye-slash');
            }
        });
    });

    // --- Form Input Focus Animation ---
    document.querySelectorAll('.form-group input').forEach(input => {
        input.addEventListener('focus', () => {
            input.closest('.form-group').classList.add('focused');
        });

        input.addEventListener('blur', () => {
            input.closest('.form-group').classList.remove('focused');
        });
    });

    // --- Form Validation Visual Feedback ---
    document.querySelectorAll('.auth-form').forEach(form => {
        form.addEventListener('submit', (e) => {
            const inputs = form.querySelectorAll('input[required]');
            let isValid = true;

            inputs.forEach(input => {
                if (!input.value.trim()) {
                    isValid = false;
                    input.style.borderColor = '#ea5455';
                    input.style.boxShadow = '0 0 0 3px rgba(234, 84, 85, 0.12)';

                    // Reset after 2 seconds
                    setTimeout(() => {
                        input.style.borderColor = '';
                        input.style.boxShadow = '';
                    }, 2000);
                }
            });

            if (!isValid) {
                e.preventDefault();
            }
        });
    });

    // --- Confirm Password Matching (Reset Password page) ---
    const newPassword = document.getElementById('newPassword');
    const confirmPassword = document.getElementById('confirmPassword');

    if (newPassword && confirmPassword) {
        confirmPassword.addEventListener('input', () => {
            if (confirmPassword.value && newPassword.value !== confirmPassword.value) {
                confirmPassword.style.borderColor = '#ea5455';
            } else if (confirmPassword.value && newPassword.value === confirmPassword.value) {
                confirmPassword.style.borderColor = '#28c76f';
                confirmPassword.style.boxShadow = '0 0 0 3px rgba(40, 199, 111, 0.12)';
            } else {
                confirmPassword.style.borderColor = '';
                confirmPassword.style.boxShadow = '';
            }
        });
    }
});
