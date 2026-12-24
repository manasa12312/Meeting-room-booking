# Domain guide: meeting room booking

**Who uses it:** office staff who want to find a free meeting room, book it, and cancel it if plans change.

All names here are made up. In every example, "now" is Monday 09:00 and times are office time.

## Key words

| Word | What it means here | Example |
|---|---|---|
| Room | A space people can book. It has a name, capacity, location and equipment. | Maple, 8 people, Floor 2, display and whiteboard |
| Booking | One room held for one date, from a start time to an end time, with a title. | Maple, Monday 10:00 to 11:00, "Sprint planning" |
| Organizer | The person who made the booking, known by their email. | asha@example.com |
| Available | No active booking covers that time, and it is within booking hours. | Maple is booked 10:00 to 11:00, so 11:00 to 12:00 is available |
| Overlap | Two bookings in the same room share some time. Touching ends do not overlap. | 10:00 to 11:00 and 10:30 to 11:30 |
| Cancelled | The organizer called it off. We keep the record, but it no longer holds the room. | Asha cancels 10:00 to 11:00, so anyone can book it |
| Upcoming | It has not ended yet, so a meeting in progress counts. | At 10:30, a 10:00 to 11:00 booking |
| Past | It has ended. | At 11:00, a 10:00 to 11:00 booking |

## Rules as examples

"Required" marks the cases the task says we must get right.

### Overlaps

A new booking overlaps an active one in the same room when it starts before the other ends **and** ends after the other starts.

| # | Already there | The user does | What should happen |
|---|---|---|---|
| 1 | Maple 10:00 to 11:00 | Books Maple 10:30 to 11:30 | Rejected with 409 (required) |
| 2 | Maple 10:00 to 11:00 | Books Maple 11:00 to 12:00 | Booked (required) |
| 3 | Maple 10:00 to 11:00 | Books Cedar 10:00 to 11:00 | Booked, different room (required) |
| 4 | Maple 10:00 to 11:00, cancelled | Books Maple 10:00 to 11:00 | Booked (required) |
| 5 | Maple 10:00 to 11:00 | Books Maple 09:00 to 10:00 | Booked |
| 6 | Maple 10:00 to 12:00 | Books Maple 10:30 to 11:00, inside it | Rejected with 409 |
| 7 | Maple 10:30 to 11:00 | Books Maple 10:00 to 12:00, around it | Rejected with 409 |
| 8 | Maple is free at 10:00 | Two people book Maple 10:00 to 11:00 at the same moment | One is booked, the other gets 409 |
| 9 | Asha has the form open. Ben then books Maple 10:00 to 11:00 | Asha books the same time | Asha sees a clear message, the times refresh, and what she typed stays (required) |

### Times

| # | The user does | What should happen |
|---|---|---|
| 10 | Books 11:00 to 10:00, or 10:00 to 10:00 | Rejected with 400: end must be after start (required) |
| 11 | Books today at 08:30, when it is 09:00 | Rejected with 400: it is in the past (required) |
| 12 | Books today at 09:00, when it is exactly 09:00 | Booked, because it does not start before now |
| 13 | Books 07:30 to 08:30, or 19:30 to 20:30 | Rejected with 400: booking hours are 08:00 to 20:00 |
| 14 | Books 08:00 to 20:00 | Booked, there is no maximum length |
| 15 | Books 10:10 to 11:00 | Rejected with 400: times go in 15-minute steps |

A booking has one date, so it cannot run past midnight.

### Other checks and cancelling

| # | Already there | The user does | What should happen |
|---|---|---|---|
| 16 | Any room | Leaves out the title, or enters a bad email | Rejected with 400, with the error next to that field |
| 17 | No such room | Books it | 404 |
| 18 | Asha has Maple 10:00 to 11:00 | Asha cancels it at 09:00 | Cancelled, and the time is free again |
| 19 | Asha has Maple 09:00 to 10:00 | Asha cancels it at 09:00 or later | Rejected with 409: it has already started |
| 20 | Asha has Maple 10:00 to 11:00 | Ben tries to cancel it | 404, and the booking stays |
| 21 | Asha has already cancelled Maple 10:00 to 11:00 | Asha cancels it again | Rejected with 409: it is already cancelled |
| 22 | asha@example.com has Maple 10:00 to 11:00 | Looks up or cancels it as Asha@Example.com | Works, because capital letters are ignored |

### Finding rooms

| # | Already there | The user does | What should happen |
|---|---|---|---|
| 23 | Maple for 8, Cedar for 4 | Filters by capacity 6 | Only Maple shows, because 6 means "at least 6" |
| 24 | Maple has a display and whiteboard, Cedar only a display | Picks display and whiteboard | Only Maple shows, because a room must have everything picked |
| 25 | Asha has Maple 10:00 to 11:00, "Sprint planning" | Ben looks at Maple for that day | He sees the time and title, but not Asha's email |
| 26 | Maple has no bookings today, and it is 10:07 | Asha looks at Maple for today | 08:00 to 10:15 shows as "Already passed", and free time starts at 10:15 |

## Questions

### Answered

| Question | Answer | Why |
|---|---|---|
| What counts as a past booking? | Any start time before now, including earlier today | Nobody can use a room at a time that has gone |
| How do we know whose bookings to show, with no login? | By email. It is required when booking, and "My bookings" asks for it. This is not real security: anyone who knows an email can use it | Two people can share a name, but not an email |
| When can rooms be booked? | 08:00 to 20:00, starting and ending on the same day | It covers a normal working day, with room for early and late meetings |
| Are there time steps or a maximum length? | 15-minute steps, no maximum | Steps avoid odd gaps like 10:07, and some workshops last all day |
| Can a meeting be cancelled once it has started? | No | The task only lets people cancel upcoming bookings, and part of the time is already used |
| Where do ongoing and cancelled bookings appear? | Ongoing ones stay under Upcoming until they end. Cancelled ones stay in the list with a label | A meeting in progress is not over, and people want to see that a cancel worked |
| What if someone cancels another person's booking? | 404 | The task says only the organizer can cancel, and 403 is not in its list of status codes |
| How are times stored? | In UTC, using one office time zone set in configuration | The task asks for times to be stored the same way everywhere |
| Does the capacity filter mean "at least"? | Yes, 6 shows rooms for 6 or more | A group of 6 fits in a room for 8 |
| If two kinds of equipment are picked, must a room have both? | Yes | Someone who needs both cannot use a room with only one |
| Does a room's day view show who booked it? | No, only the time and title | The email is what lets someone cancel, so it should not be on show |
| Do capital letters matter in emails? | No, Asha@example.com and asha@example.com are the same person | Phones often add a capital letter, and that should not hide a booking |
| What happens if someone cancels a booking twice? | 409: it is already cancelled | It is clearer than pretending the second cancel did something |
| Which time zone is the office in? | Bangalore time (Asia/Kolkata), kept as a setting | The office is in Bangalore. It decides what "now" and "today" mean |

### Still open

None right now. Add new questions here as they come up.
