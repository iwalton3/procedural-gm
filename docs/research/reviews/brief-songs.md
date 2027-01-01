# Brief: read eleven songs as a listener who reads scores

A program composes whole songs. You get eleven of them written out bar by bar, S01 to S11, and two pairs of shorter passages, P1 and P2. The question is only this: **are they interesting, and are they well composed?** Not whether the sounds are good, which you cannot hear, and not how the program could work.

A few of the songs are controls. We will not say which or how many, so judge every one by its notes alone.

**How to read.** Each `S..md` has the form, then one line for each bar: chords, tune, bass, drums, who else plays, and how busy the bar is. `~12` means "the same as in bar 12". `S..json` has every note, if you want to check something with a small script (python3 or node, in your own folder). Sing the tunes in your head: work out intervals, contour, where a phrase breathes, and what comes back. Judge each song as what its kind of music wants to be. An ambient piece that hardly moves or an acid track that turns on one bar is not boring because of that, but it can still be a dull one of its kind.

**Rules.** Read only the files in your own folder. Do not look at any repository, at other folders, or on the web, and do not start other agents. If you already know something about this project from your context, leave it out and say so in one line. Do not guess to fill a gap: "I cannot tell from a score" is a good answer. Praise only what you can point at. If a song is fine, say it is fine.

**Write your review into `review.md` in your folder**, in this order:

1. **A table**, one row for each song: name | interest 1 to 10 | craft 1 to 10 | in five words or fewer, what one remembers. Use the whole scale: 5 is an ordinary song of its kind on an ordinary album, 8 is one you would play to a friend, 2 is one where something is wrong.
2. **Ranking** of all eleven by "I would hear this again", best first.
3. **For each song, 4 to 8 lines:** what the main idea is and whether it is one; what happens to it over the song; the best moment, with its bars; the bars where you would stop listening, and why; whether the last chorus (or the top) is worth the way there; the one change that would help most.
4. **P1 and P2:** in each pair, which one is more interesting, A or B, how sure you are in percent, and why. The two are versions of the same piece.
5. **What you see across songs:** at most five weaknesses that come back, each with at least three places (song and bars), and at most three strengths, with places. Say for each weakness how many of your eleven songs have it. Do not turn them into rules for every song: the maker wants songs to differ, so say in which kinds of songs, and how often, a change would be good.
6. **What you are least sure about.**

Check every claim about bars against the file before you write it. Simple, short sentences. Your final message: the table, the ranking, the answers to P1 and P2, and section 5, nothing else.
