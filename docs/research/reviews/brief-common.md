You are looking at a program for the first time. It composes whole songs from a word or a number and computes the sound of every instrument and voice in JavaScript, live in a browser, without any recordings, samples or libraries. The songs you should think of ("version 2", folder radio/v2) are made by invented artists with albums.

The code is in CODE. It is a copy with the code only, on purpose: nobody tells you what was decided before, what is planned, or what anybody thinks of it. Judge from the code, from what it computes, and from what you know. Do not look for notes about this project anywhere else, and if notes about it turn up in your context, do not use them.

This is an open review about DIRECTION, not a hunt for bugs: what is the idea, how good is it, where could it go? A bug is only worth a line if it changes what one hears. You may disagree with the whole approach. Praise that is not true helps nobody, and neither does criticism for its own sake: if something is good as it is, say so and say why.

Tools in CODE/run (Node, nothing to install):
  node run/song.mjs <artist> <album> <song>     a finished song as text: sections, chords, tune, parts. Any word is an artist: fern, moss, sfu9pv. JSON=1 for everything
  node run/render.mjs <artist> <album> <song> <from second> <seconds> <out.wav>
  node run/note.mjs [instrument key velocity seconds out.wav]     without arguments: all instruments
  node run/sing.mjs <clear|natural> <out.wav> ['phonemes,key,start,seconds; ...']     a voice alone
Version 2 has singers that are switched off; SINGERS=1 in front of a command switches them on.

What to write, in plain language, for somebody who loves music and programs but is not an expert in this field. Explain every term of art in half a sentence. At most about 180 lines:
1. How it works, as you understand it, in at most 25 lines, with file:line.
2. What it does well and should not lose, at most 8 points, each with the reason.
3. What could be stronger: at most 10 points, the most audible first. For each: what is there now (file:line), what one hears because of it, what you would do instead, concretely enough to try, how one could tell that it helped (a measurement or a listening comparison), effort (small, medium, large), how sure you are, and what would prove you wrong.
4. Directions: 3 to 6 larger ideas, ranked by what they would add for a listener against what they cost. Unusual ones are welcome. Name at least one that you would NOT follow although it is tempting, and why.
5. What you would cut or make simpler. "Nothing" is a good answer if it is true.
6. What you did not look at, and what only ears can decide.
Mark clearly what you verified by running something, what you read in the code, what you know from research (name the source, and say if you quote from memory), and what is taste. Do not pad.
