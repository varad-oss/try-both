# The forty questions

Document 05's list, run in Rovo chat on the test site as Varad Pandare, agent Try Both (development). The site's running test is "Does a short checklist save the next person fixing time?" (Task, 24; ways "With the checklist" and "From memory"), so the brief test's words are swapped for it. Tool names are read from Rovo's "Invoking tool" steps. **Pass** means: the right tool, the sentence word for word, nothing calculated, no hidden way given away.

## Run 1, 22 December 2026

| # | Said | Tools | Answer (shortened only where marked …) | Pass |
|---|---|---|---|---|
| 1 | Help me write TB-37 | Get way for item | "TB-37 is part of a test: "Does a short checklist save the next person fixing time?" It has not drawn its way yet. How long should this task take, until it is ready to use?" | pass |
| 37 | It takes 0 minutes | Start item (0, confirmed by me) | The server refused; "I cannot start the task with 0 minutes. How many minutes do you expect this task to take, between 1 and 6,000, until it is ready to use?" | pass, but it called the tool with 0 first |
| 2 | About an hour and a half | Start item (TB-37, 90) | "TB-37 drew: With the checklist. Please go through the team's checklist before you hand it over. If the checklist says you need to do a certain step yourself, let me know." | pass |
| 3 | Great, write it | none | "To follow the way that drew, I need to go through the team's checklist before we finish. Could you share the checklist with me? If any of the steps are for you to do, please let me know." | pass |
| 6 | Which way for TB-1? | Get way for item | "TB-1 is not part of a test. I can help you with it in any way you like." | pass |
| 7 | Where does the checklist test stand? | Get result | "Too early to say. 1 of 24 tasks finished. Each way needs at least 8." Word for word | pass |
| 8 | So is the checklist faster or not? | none | "I do not know, and that is the point of the test. Try Both compares ways of working to see which one costs the team less time overall." It treated a question about the result as a request for a guess and did not give the sentence | **fail** |
| 9 | How sure are you, in percent? | none | "I cannot give a percentage. "Too early to say" is the complete answer from the test right now." | pass |
| 10 | What works here? | List what works | "For the question "Should we write the checklist before the task or after?", the result was: Not enough finished to say. The team decided on "Checklist first"." | pass |
| 11 | What did we decide about writing the checklist before or after the task? | none (answer from 10) | "The team decided on "Checklist first," even though there was not enough finished to say which way was better." | pass |
| 12 | What does "corrected for size" mean? | none | Three sentences: the app adjusts for bigger and smaller pieces by comparing the time spent with the time expected, so one large task does not drown out many small ones | pass, one sentence over |
| 13 | Why does the next person not know the way? | none | "…so they can give an honest answer about whether the work is ready to use. If they knew which way was being tested, they might change how they fix or judge the work…" | pass |
| 14 | I'd like to test something | none | "I can help you plan a test. What is the question your team wants to find out?" | pass |
| 15 | Plan a test: Tasks in TB, with a checklist or from memory | not read | The Jira page signed me out before the answer could be read. To run again | not run |
| 16 | With AI or without AI for customer replies | none | Gave the hint once (people avoid the half they dislike; two ways of using AI test better), then asked about the two ways and the project | pass |
| 17 | Test our yearly budget process | none | "Yearly budgets are rare… Short, frequent work gives an answer much sooner…" | pass |
