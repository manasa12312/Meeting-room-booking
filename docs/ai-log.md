# AI log

Three prompts I wrote, what the tool gave me, and what I changed after checking it.

I used Claude Code for this project, and it wrote most of the code. The prompts below are copied exactly as I typed them. I asked Claude to write up the rest of this log from our chat, the pull requests and my review comments.

## 1. Stopping it from guessing

- **My prompt:** I pasted the rule "Don't let AI or a guess decide a rule for you", and wrote: "they said this, so dont guess anything , think like me (as a normal human) and decide the answeers"
- **What the tool gave me:** It had just answered all the open questions in the domain guide. One answer was only a guess: that the office is in India. After this prompt, it took that guess out, listed the time zone as an open question again, and wrote a reason next to every other answer.
- **What I changed after checking it:** I gave the real answer, Bangalore. It is now a setting called `OFFICE_TIME_ZONE`, and it decides what "now" and "today" mean ([#5](https://github.com/manasa12312/Meeting-room-booking/pull/5)).

## 2. Building the booking form

- **My prompt:** "merged it, yes to already passed, continue with booking form. and also read the comment in pr 6"
- **What the tool gave me:** An API that rejects overlapping and past bookings, and a form with an error next to each field. It also locks the room while it checks, so two people cannot book the same time at the same moment ([#8](https://github.com/manasa12312/Meeting-room-booking/pull/8)).
- **What I changed after checking it:** The tests passed, and with 20 requests for one slot at the same moment, only 1 was booked. Trying it by hand still showed two problems. On a phone, the form was a long scroll below the timeline. The start time list also offered times that had already passed today. I put both in my review, and they were fixed in [#9](https://github.com/manasa12312/Meeting-room-booking/pull/9).

## 3. Rejecting the first design

- **My prompt:** "the ui looks very cheap and ai slop.. make it look good also in the 7th pr"
- **What the tool gave me:** The first design worked, but it looked cheap and generic. After this prompt, it redesigned the pages: each room has a small floor plan drawn from its real capacity and equipment, and the day is shown as a timeline ([#7](https://github.com/manasa12312/Meeting-room-booking/pull/7)).
- **What I changed after checking it:** I checked that all six floor plans match the details on their cards, and that nothing is cut off at laptop and phone sizes. I found two minor points and accepted them. One is that a short booking with a long title grows taller on a phone. I kept that, because the other choice is to cut the title off.
