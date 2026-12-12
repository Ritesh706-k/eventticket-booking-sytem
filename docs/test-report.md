# Test report

Generated 2026-12-12 by running the suites.

## Backend: pytest on PostgreSQL 17 (includes the concurrency tests)

```
tests/test_auth_api.py::test_register_creates_user_without_exposing_password PASSED [  1%]
tests/test_auth_api.py::test_register_cannot_choose_admin_role PASSED    [  2%]
tests/test_auth_api.py::test_register_duplicate_email_is_conflict_case_insensitive PASSED [  3%]
tests/test_auth_api.py::test_register_rejects_invalid_email PASSED       [  4%]
tests/test_auth_api.py::test_register_rejects_short_password PASSED      [  5%]
tests/test_auth_api.py::test_login_returns_bearer_token PASSED           [  6%]
tests/test_auth_api.py::test_login_wrong_password_is_401 PASSED          [  7%]
tests/test_auth_api.py::test_login_unknown_user_gives_same_401 PASSED    [  8%]
tests/test_auth_api.py::test_me_requires_token PASSED                    [  9%]
tests/test_auth_api.py::test_me_returns_current_user PASSED              [ 10%]
tests/test_auth_api.py::test_me_rejects_bad_token PASSED                 [ 11%]
tests/test_booking_api.py::test_booking_creates_confirmed_record_and_reduces_seats PASSED [ 12%]
tests/test_booking_api.py::test_booking_all_remaining_seats_then_sold_out PASSED [ 13%]
tests/test_booking_api.py::test_total_price_uses_decimal_precision PASSED [ 14%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[0] PASSED [ 15%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[-1] PASSED [ 16%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[2.5] PASSED [ 17%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[two] PASSED [ 18%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[None] PASSED [ 19%]
tests/test_booking_api.py::test_invalid_ticket_count_is_rejected_and_seats_unchanged[True] PASSED [ 20%]
tests/test_booking_api.py::test_missing_ticket_field_is_rejected PASSED  [ 21%]
tests/test_booking_api.py::test_more_tickets_than_seats_is_rejected_with_clear_error PASSED [ 22%]
tests/test_booking_api.py::test_booking_requires_authentication PASSED   [ 23%]
tests/test_booking_api.py::test_booking_unknown_event_is_404 PASSED      [ 24%]
tests/test_booking_api.py::test_past_event_cannot_be_booked PASSED       [ 25%]
tests/test_booking_api.py::test_event_that_starts_while_user_waits_cannot_be_booked PASSED [ 26%]
tests/test_booking_api.py::test_admin_can_add_seats PASSED               [ 27%]
tests/test_booking_api.py::test_adding_seats_to_sold_out_event_reopens_it PASSED [ 28%]
tests/test_booking_api.py::test_add_seats_forbidden_for_regular_user PASSED [ 29%]
tests/test_booking_api.py::test_add_seats_requires_authentication PASSED [ 30%]
tests/test_booking_api.py::test_add_seats_rejects_invalid_amounts[0] PASSED [ 31%]
tests/test_booking_api.py::test_add_seats_rejects_invalid_amounts[-3] PASSED [ 32%]
tests/test_booking_api.py::test_add_seats_rejects_invalid_amounts[1.5] PASSED [ 33%]
tests/test_booking_api.py::test_add_seats_rejects_invalid_amounts[ten] PASSED [ 34%]
tests/test_booking_api.py::test_add_seats_rejects_invalid_amounts[None] PASSED [ 35%]
tests/test_booking_api.py::test_add_seats_unknown_event_is_404 PASSED    [ 36%]
tests/test_concurrency.py::test_simultaneous_bookings_never_oversell PASSED [ 37%]
tests/test_concurrency.py::test_simultaneous_cancels_return_seats_once PASSED [ 38%]
tests/test_error_format.py::test_validation_error_names_the_field PASSED [ 39%]
tests/test_error_format.py::test_invalid_ticket_count_message_names_tickets PASSED [ 40%]
tests/test_error_format.py::test_missing_body_field_is_readable PASSED   [ 41%]
tests/test_error_format.py::test_multiple_problems_are_all_reported PASSED [ 42%]
tests/test_error_format.py::test_non_numeric_path_id_is_readable PASSED  [ 43%]
tests/test_error_format.py::test_auth_and_domain_errors_keep_the_same_shape PASSED [ 44%]
tests/test_events_api.py::test_admin_can_create_event PASSED             [ 45%]
tests/test_events_api.py::test_create_requires_authentication PASSED     [ 46%]
tests/test_events_api.py::test_create_forbidden_for_regular_user PASSED  [ 47%]
tests/test_events_api.py::test_duplicate_code_is_rejected_with_clear_error PASSED [ 48%]
tests/test_events_api.py::test_duplicate_code_is_case_insensitive PASSED [ 50%]
tests/test_events_api.py::test_create_rejects_past_date PASSED           [ 51%]
tests/test_events_api.py::test_create_rejects_naive_datetime PASSED      [ 52%]
tests/test_events_api.py::test_create_rejects_negative_price_and_seats PASSED [ 53%]
tests/test_events_api.py::test_create_rejects_blank_fields PASSED        [ 54%]
tests/test_events_api.py::test_list_requires_authentication PASSED       [ 55%]
tests/test_events_api.py::test_list_returns_only_upcoming_sorted_by_date PASSED [ 56%]
tests/test_events_api.py::test_search_by_name_partial_case_insensitive PASSED [ 57%]
tests/test_events_api.py::test_search_by_venue PASSED                    [ 58%]
tests/test_events_api.py::test_search_by_category_is_case_insensitive PASSED [ 59%]
tests/test_events_api.py::test_search_by_price_range PASSED              [ 60%]
tests/test_events_api.py::test_search_by_date_range PASSED               [ 61%]
tests/test_events_api.py::test_search_combines_filters PASSED            [ 62%]
tests/test_events_api.py::test_search_without_filters_returns_all_upcoming PASSED [ 63%]
tests/test_events_api.py::test_search_rejects_inverted_ranges PASSED     [ 64%]
tests/test_events_api.py::test_search_requires_authentication PASSED     [ 65%]
tests/test_events_api.py::test_admin_can_update_event_partially PASSED   [ 66%]
tests/test_events_api.py::test_update_forbidden_for_regular_user PASSED  [ 67%]
tests/test_events_api.py::test_update_unknown_event_is_404 PASSED        [ 68%]
tests/test_events_api.py::test_update_to_existing_code_is_rejected PASSED [ 69%]
tests/test_events_api.py::test_update_keeping_own_code_is_allowed PASSED [ 70%]
tests/test_events_api.py::test_update_rejects_past_date_and_empty_body PASSED [ 71%]
tests/test_events_api.py::test_admin_can_delete_event PASSED             [ 72%]
tests/test_events_api.py::test_delete_forbidden_for_regular_user PASSED  [ 73%]
tests/test_events_api.py::test_delete_unknown_event_is_404 PASSED        [ 74%]
tests/test_events_api.py::test_delete_event_with_bookings_is_conflict PASSED [ 75%]
tests/test_health.py::test_unknown_route_returns_404 PASSED              [ 76%]
tests/test_my_bookings_and_cancel_api.py::test_my_bookings_requires_authentication PASSED [ 77%]
tests/test_my_bookings_and_cancel_api.py::test_my_bookings_empty_for_new_user PASSED [ 78%]
tests/test_my_bookings_and_cancel_api.py::test_my_bookings_lists_only_own_with_event_details PASSED [ 79%]
tests/test_my_bookings_and_cancel_api.py::test_my_bookings_newest_first PASSED [ 80%]
tests/test_my_bookings_and_cancel_api.py::test_booking_keeps_price_paid_when_event_price_changes PASSED [ 81%]
tests/test_my_bookings_and_cancel_api.py::test_cancel_marks_cancelled_and_returns_seats PASSED [ 82%]
tests/test_my_bookings_and_cancel_api.py::test_cancelled_booking_still_listed_with_status PASSED [ 83%]
tests/test_my_bookings_and_cancel_api.py::test_cannot_cancel_twice_and_seats_returned_once PASSED [ 84%]
tests/test_my_bookings_and_cancel_api.py::test_only_owner_can_cancel PASSED [ 85%]
tests/test_my_bookings_and_cancel_api.py::test_admin_cannot_cancel_someone_elses_booking PASSED [ 86%]
tests/test_my_bookings_and_cancel_api.py::test_cannot_cancel_after_event_started PASSED [ 87%]
tests/test_my_bookings_and_cancel_api.py::test_cancel_unknown_booking_is_404 PASSED [ 88%]
tests/test_my_bookings_and_cancel_api.py::test_cancel_requires_authentication PASSED [ 89%]
tests/test_my_bookings_and_cancel_api.py::test_cancelled_seats_can_be_booked_again PASSED [ 90%]
tests/test_security.py::test_hash_is_not_plaintext_and_verifies PASSED   [ 91%]
tests/test_security.py::test_wrong_password_does_not_verify PASSED       [ 92%]
tests/test_security.py::test_token_round_trip_carries_subject_and_role PASSED [ 93%]
tests/test_security.py::test_expired_token_is_rejected PASSED            [ 94%]
tests/test_security.py::test_garbage_token_is_rejected PASSED            [ 95%]
tests/test_seed.py::test_seed_creates_admin_who_can_log_in PASSED        [ 96%]
tests/test_seed.py::test_seed_creates_upcoming_demo_events PASSED        [ 97%]
tests/test_seed.py::test_seed_is_idempotent PASSED                       [ 98%]
tests/test_seed.py::test_demo_events_start_at_sensible_indian_times PASSED [100%]
Name                           Stmts   Miss  Cover
app/__init__.py                    0      0   100%
app/clock.py                       3      0   100%
app/config.py                     13      0   100%
app/database.py                   16      4    75%
app/deps.py                       21      1    95%
app/exceptions.py                 15      0   100%
app/main.py                       25      0   100%
app/models.py                     53      3    94%
app/repositories/__init__.py       0      0   100%
app/repositories/bookings.py      21      0   100%
app/repositories/events.py        64      0   100%
app/repositories/users.py         15      0   100%
app/routers/__init__.py            0      0   100%
app/routers/auth.py               17      0   100%
app/routers/bookings.py           17      0   100%
app/routers/events.py             37      0   100%
app/schemas.py                   124      3    98%
app/security.py                   29      2    93%
app/seed.py                       25      4    84%
app/services/__init__.py           0      0   100%
app/services/auth.py              24      3    88%
app/services/bookings.py          64      2    97%
app/services/events.py            62      6    90%
TOTAL                            645     28    96%
================== 98 passed, 1 warning in 64.50s (0:01:04) ===================
```

## Frontend: Vitest + React Testing Library

```
 RUN  v5.1.2 frontend
      Coverage enabled with v8
 ✓ src/lib/rules.test.ts > eventState > is bookable with seats and a future start 3ms
 ✓ src/lib/rules.test.ts > eventState > is sold out with zero seats 0ms
 ✓ src/lib/rules.test.ts > eventState > is started at or after the start time, even if seats remain 1ms
 ✓ src/lib/rules.test.ts > ticketError > rejects 0 0ms
 ✓ src/lib/rules.test.ts > ticketError > rejects -1 0ms
 ✓ src/lib/rules.test.ts > ticketError > rejects 2.5 0ms
 ✓ src/lib/rules.test.ts > ticketError > rejects NaN 0ms
 ✓ src/lib/rules.test.ts > ticketError > rejects more than available 0ms
 ✓ src/lib/rules.test.ts > ticketError > accepts 1 up to available 0ms
 ✓ src/lib/rules.test.ts > buildSearchParams > is empty when no filter is set 0ms
 ✓ src/lib/rules.test.ts > buildSearchParams > includes trimmed text and price filters only when filled 0ms
 ✓ src/lib/rules.test.ts > buildSearchParams > turns dates into an inclusive, timezone-aware day range 0ms
 ✓ src/lib/rules.test.ts > formatMoney > formats rupees with grouping 20ms
 ✓ src/api/client.test.ts > request > sends JSON and the bearer token 10ms
 ✓ src/api/client.test.ts > request > throws ApiError carrying the server message 3ms
 ✓ src/api/client.test.ts > request > returns undefined for 204 1ms
 ✓ src/api/client.test.ts > request > explains network failures 2ms
 ✓ src/api/client.test.ts > request > clears the token and notifies when a logged-in request gets 401 2ms
 ✓ src/api/client.test.ts > request > does not treat a failed login as an expired session 1ms
 ✓ src/auth/auth.test.tsx > route guards > sends visitors who are not logged in to the login page 187ms
 ✓ src/auth/auth.test.tsx > route guards > keeps regular users out of the admin page 72ms
 ✓ src/pages/bookings.test.tsx > my bookings > lists tickets, total and status 260ms
 ✓ src/auth/auth.test.tsx > route guards > lets admins open the admin page 32ms
 ✓ src/auth/auth.test.tsx > route guards > returns to login when the session has expired 26ms
 ✓ src/pages/dashboard.test.tsx > event list > shows each event with venue, price and seats 301ms
 ✓ src/pages/bookings.test.tsx > my bookings > offers Cancel only on bookings that can still be cancelled 68ms
 ✓ src/pages/dashboard.test.tsx > event list > disables booking for sold-out and already-started events 70ms
 ✓ src/pages/dashboard.test.tsx > event list > has a friendly empty state 22ms
 ✓ src/pages/dashboard.test.tsx > event list > shows an error when events cannot be loaded 26ms
 ✓ src/pages/bookings.test.tsx > my bookings > cancels after confirmation and refreshes 138ms
 ✓ src/pages/bookings.test.tsx > my bookings > shows the server reason when cancelling fails 111ms
 ✓ src/pages/bookings.test.tsx > my bookings > has a friendly empty state 28ms
 ✓ src/auth/auth.test.tsx > login > logs in and shows the events 441ms
 ✓ src/pages/dashboard.test.tsx > search and filter > queries the search endpoint with the chosen filters 316ms
 ✓ src/pages/admin.test.tsx > admin > adds an event 923ms
 ✓ src/pages/dashboard.test.tsx > search and filter > returns to the full list when filters are cleared 312ms
 ✓ src/auth/auth.test.tsx > login > shows the server message when credentials are wrong 337ms
 ✓ src/pages/dashboard.test.tsx > booking > shows a live total as the quantity changes 138ms
 ✓ src/pages/admin.test.tsx > admin > shows a duplicate-code error inside the form 259ms
 ✓ src/pages/dashboard.test.tsx > booking > will not go below 1 or above the seats left 280ms
 ✓ src/pages/admin.test.tsx > admin > sends only the changed fields when editing 287ms
 ✓ src/auth/auth.test.tsx > register > creates the account and logs straight in 477ms
 ✓ src/pages/admin.test.tsx > admin > deletes only after confirmation 132ms
 ✓ src/pages/dashboard.test.tsx > booking > books the tickets, closes the dialog and refreshes the list 212ms
 ✓ src/pages/admin.test.tsx > admin > adds seats 175ms
 ✓ src/pages/dashboard.test.tsx > booking > keeps the dialog open and explains a server rejection 154ms
 ✓ src/auth/auth.test.tsx > register > shows why registration failed 540ms
 Test Files  6 passed (6)
      Tests  47 passed (47)
   Start at  19:19:52
   Duration  4.74s (environment 45%, tests 36%, setup 11%, import 4%, worker 2%, transform 2%)
 % Coverage report from v8
-------------------|---------|----------|---------|---------|-------------------
File               | % Stmts | % Branch | % Funcs | % Lines | Uncovered Line #s 
-------------------|---------|----------|---------|---------|-------------------
All files          |   95.78 |    89.24 |      95 |   98.93 |                   
 src/api           |   97.82 |    94.44 |      95 |     100 |                   
  client.ts        |   96.77 |    94.44 |    87.5 |     100 | 57                
 src/auth          |    92.1 |    92.85 |   92.85 |   93.54 |                   
  AuthContext.tsx  |      88 |       75 |    90.9 |      90 | 44-45             
 src/components    |   95.09 |       88 |   90.38 |   98.85 |                   
  ...eatsModal.tsx |     100 |       50 |     100 |     100 | 32                
  BookingModal.tsx |   94.11 |    91.66 |   85.71 |   93.75 | 47                
  ...FormModal.tsx |      95 |    91.66 |     100 |     100 | 35                
  Modal.tsx        |     100 |       50 |     100 |     100 | 17-25             
  Toast.tsx        |      80 |    66.66 |   55.55 |     100 | 32                
 src/lib           |   93.82 |    86.79 |     100 |     100 |                   
  categories.ts    |     100 |       50 |     100 |     100 | 11                
  eventForm.ts     |      80 |    83.33 |     100 |     100 | 51-54             
  useAsync.ts      |      95 |    83.33 |     100 |     100 | 16                
  useSubmit.ts     |     100 |       50 |     100 |     100 | 14                
 src/pages         |     100 |    90.19 |     100 |     100 |                   
  Admin.tsx        |     100 |    88.88 |     100 |     100 | 42,44             
  Dashboard.tsx    |     100 |    94.44 |     100 |     100 | 26                
  MyBookings.tsx   |     100 |    86.66 |     100 |     100 | 28,49             
-------------------|---------|----------|---------|---------|-------------------
=============================== Coverage summary ===============================
Statements   : 95.78% ( 318/332 )
Branches     : 89.24% ( 166/186 )
Functions    : 95% ( 133/140 )
Lines        : 98.93% ( 280/283 )
================================================================================
```
