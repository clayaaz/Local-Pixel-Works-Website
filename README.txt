LOCAL PIXEL WORKS
Open dist/index.html to preview. The three demos use bundled AI-generated photos. Orders and reservations are fictional. Only the agency form is wired for email.

Run the project with Node.js 20 or newer: node server.cjs
Local address: http://127.0.0.1:8792
For hosting use a Node host, set HOST to 0.0.0.0 on the host and use the assigned PORT. Serve over HTTPS. Static hosting alone only provides email drafts.

EMAIL SETUP
1. Verify localpixelworks.com as a sending domain with Resend and confirm brandonmiller@localpixelworks.com can receive mail.
2. Create a sending API key and store it as RESEND_API_KEY in the server environment. Never place the key in dist or share it. Restart the server.
3. The button changes from Download email draft to Send request. Send a test using non-sensitive sample data and confirm inbox delivery. See https://resend.com/docs/api-reference/emails/send-email

All package inquiries use the fixed recipient brandonmiller@localpixelworks.com. Sender is inquiries@localpixelworks.com and reply-to is the visitor. Files are sent via Resend, not saved by the Node server. A successful response means accepted for sending, not guaranteed delivery. Without a key the form downloads an .eml draft for manual sending.

Before accepting public submissions add appropriate privacy disclosures, spam protection and upload scanning. Extensions and sizes are checked, but documents are untrusted. The demos never send data to the agency.
