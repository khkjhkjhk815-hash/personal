// main.js
// This script handles the asynchronous submission of the contact form.
// It sends the form data to the server via the Fetch API and shows
// feedback to the user based on the response.

document.addEventListener('DOMContentLoaded', () => {
  const form = document.getElementById('contactForm');
  const feedbackEl = document.getElementById('formFeedback');

  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    // Gather form data
    const name = form.name.value.trim();
    const email = form.email.value.trim();
    const message = form.message.value.trim();

    // Simple client‑side validation
    if (!name || !email || !message) {
      feedbackEl.textContent = 'يرجى ملء جميع الحقول.';
      feedbackEl.className = 'form-feedback error';
      return;
    }

    // Send POST request to the back‑end
    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({ name, email, message })
      });
      const data = await response.json();
      if (data.success) {
        feedbackEl.textContent = 'تم إرسال رسالتك بنجاح! سيتم التواصل معك قريباً.';
        feedbackEl.className = 'form-feedback success';
        form.reset();
      } else {
        feedbackEl.textContent = data.error || 'حدث خطأ أثناء إرسال رسالتك. حاول مرة أخرى لاحقاً.';
        feedbackEl.className = 'form-feedback error';
      }
    } catch (err) {
      console.error(err);
      feedbackEl.textContent = 'حدث خطأ أثناء إرسال رسالتك. حاول مرة أخرى لاحقاً.';
      feedbackEl.className = 'form-feedback error';
    }
  });
});