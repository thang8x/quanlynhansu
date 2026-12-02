# Email Settings: backend gaps

The Settings → Email screens use REST for email-configuration CRUD and GraphQL for listing/versioning notification templates. The frontend keeps entered values when an API request fails and reports the server response to the user.

## Email configuration

- Email configurations are listed with `GET /api/notifications/config?maKenh=EMAIL` and fetched by ID with `GET /api/notifications/config/{id}`.
- Creation uses `POST /api/notifications/config`, updates use `PUT /api/notifications/config/{id}` with `expectedRowVersion`, and deletion uses `DELETE /api/notifications/config/{id}`.
- A stale row version returns HTTP 409; the frontend reports this as a configuration conflict and requires the user to reload before retrying.
- SMTP host, port, TLS, and secret reference remain server-managed and read-only.
- The API does not return the table's created/updated timestamps.

## Templates

- `danhSachMauThongBao` returns template HTML, so the editor opens directly from the list response without an additional detail request.
- `taoPhienBanMauThongBao` creates a new version. The API does not update an existing version or delete/deactivate templates.
- The editor can produce color and other inline style formatting. The current API HTML sanitizer does not permit `style` or `class` attributes, so saving such formatting may be rejected. The frontend preserves the editor content and displays the API error; the backend sanitizer must allow the required attributes for styled HTML to persist.

Template deletion remains unavailable until a matching backend endpoint is implemented.
