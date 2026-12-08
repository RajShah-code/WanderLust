/**
 * WanderLust — Client-Side Form Validation
 * Targets any form with [novalidate] attribute.
 * Works for both new-listing and update-listing forms.
 */
document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form[novalidate]');

    // Guard: exit silently if no validatable form exists on this page
    if (!form) return;

    let hasAttemptedSubmit = false;

    // ---- Rules ----
    const rules = {
        title:       { min: 3,  msg: 'Title must be at least 3 characters.' },
        description: { min: 10, msg: 'Description must be at least 10 characters.' },
        price:       { positive: true, msg: 'Price must be a positive number.' },
        location:    { required: true, msg: 'Location cannot be empty.' },
        country:     { required: true, msg: 'Country cannot be empty.' },
        image:       { url: true, msg: 'Please enter a valid URL (or leave blank).' },
    };

    // ---- Validate a single field ----
    const validateField = (input) => {
        const rule = rules[input.name];
        if (!rule) return true; // no rule → always valid

        const value = input.value.trim();
        let isValid = true;

        if (rule.min)      isValid = value.length >= rule.min;
        if (rule.required) isValid = value.length > 0;
        if (rule.positive) {
            const n = parseFloat(value);
            isValid = !isNaN(n) && n > 0;
        }
        if (rule.url && value !== '') {
            try { new URL(value); } catch (_) { isValid = false; }
        }

        // --- Apply UI feedback ---
        // Remove old error
        const existingErr = input.parentElement.querySelector('.field-error');
        if (existingErr) existingErr.remove();

        if (isValid) {
            input.style.borderColor = '';
            input.style.boxShadow = '';
            input.removeAttribute('aria-invalid');
        } else {
            input.style.borderColor = '#A8361F';
            input.style.boxShadow = '0 0 0 3px rgba(168,54,31,0.14)';
            input.setAttribute('aria-invalid', 'true');
            // Insert error message
            const errEl = document.createElement('p');
            errEl.className = 'field-error';
            errEl.textContent = rule.msg;
            input.insertAdjacentElement('afterend', errEl);
        }

        return isValid;
    };

    // ---- Reset field style on focus ----
    form.querySelectorAll('input, textarea').forEach(input => {
        input.addEventListener('focus', () => {
            input.style.borderColor = '';
            input.style.boxShadow = '';
        });

        input.addEventListener('input', () => {
            if (hasAttemptedSubmit) validateField(input);
        });
    });

    // ---- On submit ----
    form.addEventListener('submit', function(e) {
        hasAttemptedSubmit = true;
        let formIsValid = true;

        form.querySelectorAll('input, textarea').forEach(input => {
            if (!validateField(input)) formIsValid = false;
        });

        if (!formIsValid) {
            e.preventDefault();
            // Scroll to first error
            const firstErr = form.querySelector('.field-error');
            if (firstErr) firstErr.scrollIntoView({ behavior: 'smooth', block: 'center' });
        }
    });
});