# Eventora — Backend Test Report

## Test Environment

- Framework: Django
- API Framework: Django REST Framework
- Database: PostgreSQL
- Test Runner: Django TestCase / REST Framework APITestCase
- Execution Command: `python manage.py test --keepdb`

## Test Results

| Metric           | Result |
| ---------------- | -----: |
| Tests discovered |     15 |
| Tests passed     |     15 |
| Tests failed     |      0 |
| Errors           |      0 |

**Overall Result: PASS**

## Test Coverage

### Accounts

- Customer registration
- Password mismatch validation
- Customer login
- Authenticated profile access

### Events

- Public event listing
- Admin event creation
- Customer event-creation restriction
- Duplicate event-code validation
- Negative ticket-price validation

### Bookings

- Successful booking and seat deduction
- Rejection of bookings exceeding available seats
- Booking cancellation and seat restoration
- Prevention of cancellation by another customer
- Prevention of duplicate cancellation

## Execution Notes

The initial test run executed all 15 tests successfully but encountered a PostgreSQL test-database cleanup error because another database session was connected.

The test suite was subsequently run with `--keepdb` to reuse the test database.

## Limitations

- This report covers the automated backend tests listed above.
- Frontend behaviour was not covered by this automated test suite.
- Past-event booking and cancellation restrictions are not covered by these tests and require further verification.
- Passing these tests does not establish complete test coverage or prove every assessment requirement.
