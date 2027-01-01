// What a singer has to say. A story is somebody who speaks, somebody they speak to, a small situation and a feeling; told by fitted.js, which finds the lines that sit on the tune. All of it is written by hand for this radio, and how it is meant to work: docs/research/lyrics.md
//   Notation: [x] may be left out, [-x] too, but not gladly, [+x] may be added, (a|b) one of them, <a|b> the word that changes when the line is said again, {} a piece of the title of the song. Two lines with / between them belong together.
//   at: what is sung about the title, by what the title is made of (thing, place, when, who, name). plain: a line worth repeating. after: what may follow either of them.
//   who: who does what the title says that somebody does, the first time and the second (I and you, if it is not said). is: what it is about, for the page. open: the first lines of a first verse. more: any verse. later: the second verse, when time has passed. turn: the bridge. end: instead of the last answer of the last chorus, now and then: how it came out. tag: for a note or three on their own. m: light, drive, near (-1 to 1), unease (0 to 1).
// Everyday words, because those are understood when a computed voice sings them (docs/research/same-words.md). Every word has to be in spoken.js: test/stories.test.js says which one is not.
import { dice } from './theory.js';
export const STORIES = {
  gone: { who: 'you I', is: 'somebody who has moved out', m: [-.45, -.2, .3, 0], at: { thing: `you [just] left {} <behind|with me>; you <left|forgot> {}; I [still] have {}; all you <left|took> was {}`, place: `I [still] look for you {}; you're not {}; the last I saw of you was {}; I leave a light on {}`, when: `{}, and <you're|I'm> not here; {}, and it's only me`, who: `I asked {} about you; I [even] asked {}; {} asked [me] <where|how> you are` },
    plain: `you could [still] come <back|home>; I'm [still] not used to this; I [still] say good <night|morning> to you`,
    after: `and the phone [just] doesn't ring / and I don't touch a thing
      and I [still] make tea for two / and I don't know what to do
      and your coat is on the chair / and I talk to it like you're there
      and your name is on the bell / and I tell them I'm doing well
      and it's only been a week / and I'm talking in my sleep
      and I [still] keep to my side / and the bed is [much] too wide
      and the light's still on / and you're really gone
      and nobody sings / and I kept your things
      and I'm fine, I guess / and I miss the mess
      and the neighbours look away / and I eat late every day
      and I've lost the taste for cake / and I keep the lamp awake`,
    open: `[I] set the table for two / [I] didn't see it until I was through
      you took your books, you took your chair / you left a square of dust [right] there
      you said you'd only take a day / you took the [good] plates and drove away
      it rained the day you packed your things / we talked about the rain
      your key was on the kitchen floor / [it was] pushed back [in] under the door
      your coat is gone / your lamp's still on
      you left at three / you left the key
      you left me half the spoons / you left on a day in June`,
    more: `I [still] buy the bread you like / I throw it out [on Friday night]
      [I] found your hair tie in the car / I don't know where you are
      your mother rings me now and then / she calls me by your name [again]
      the plant you left is doing fine / I water it, it's [almost] mine
      I cook an egg, I eat it cold / I never do the things I'm told
      I moved the bed, I painted the wall / it doesn't help [me] [much] at all
      the cat still waits beside the door / she doesn't like me any more
      I heard a car and thought of you / it was the man from number two
      I eat too late / I wash one plate
      I say your name / it sounds the same
      the bed is cold / the milk is old
      I don't look up / I use your cup
      the rooms got wide / the cat's outside
      I kept the note / you never wrote
      I told the cat / and that was that
      I found a sock / behind the clock
      I can't find the spoon / you stirred with in June
      every Sunday I make two / eggs, and neither is for you
      there's an echo in the hall / and a square of lighter wall
      I water down the wine / I tell them that I'm fine
      nobody hums in the bath / nobody does the maths
      I've learned to fold the sheets / alone, with both my feet
      I still buy all the things you used to like / and throw them out again on Friday night
      there's still a square of dust behind the door / from all the winter shoes you never wore
      I tell the neighbours you've gone up the coast / and eat another dinner made of toast
      your mother rings to ask me how I've been / and neither of us says the thing we mean
      I found a list you wrote of things to do / and most of them were things I did for you`,
    later: `[now] it's spring, I've washed your cup / I [only] put it higher up
      they say [that] you've cut [off] your hair / they say you're happy there
      [last night] I slept the whole night through / [I] woke up and didn't look for you
      I gave your [winter] coat away / it turned [quite] cold the [very] next day
      the plant has grown up to the light / I think [that] we'll be all right
      I took your name down from the bell / and nobody could tell
      the trees are green / the floor is clean
      I changed the light / it's much too bright
      I met someone new / they look like you
      I drove past your place / I put on a face
      I had a good day / I wanted to say
      now I know which stairs to skip / now I pack for one small trip`,
    turn: `[and] if you came back [here] today / I wouldn't know [quite] what to say
      I don't need you to explain / I [only] need my keys again
      some days I'm fine, some days I'm not / you'd be surprised what I forgot
      it isn't love, it isn't hate / it's half past nine, it's getting late
      I'm not all right / but I was last night
      don't come, don't write / I sleep all right`,
    end: `and I gave your coat away / and I think I'll be okay
      and I sleep in the middle now / and I got here, I don't know how
      and the light is off again / and I went to bed at ten`, tag: `you know; since you left; without you; and so on; that's all` },
  call: { is: 'a telephone, and not calling', m: [-.3, -.15, .45, .1], at: { thing: `I only called about {}; [do] you <still|even> remember {}; I [almost] told you about {}`, place: `I <almost|nearly> called you {}; I've got the phone {}; I stood {} with the phone`, when: `{}, and I <haven't|should have> called; {}, and I [still] don't call`, who: `{} said [that] I should call; I told {} instead` },
    plain: `pick up, [pick up,] it's only me; I [almost] called you <today|again>; it's [only] me <again|tonight>`,
    after: `and I put it down again / and I count from one to ten
      and I know the number by heart / and I don't know where to start
      and I [only] want to hear you talk / and I took the phone for a walk
      and I hang up on the second ring / and I didn't say a thing
      and it's [surely] too late to call / and it wasn't much at all
      and it rings and rings / and I think of things
      and I hang up first / and it's getting worse
      and I nearly said your name / and the quiet did the same`,
    open: `your number's written on my hand / it never goes the way I planned
      I've got the phone here on my knee / it [only] looks [right] back at me
      I wrote down what I want to say / I lost the paper the same day
      it's ten to nine, you're home by now / I want to ask, I don't know how
      it's half past eight / it's not too late
      I've got the phone / I'm home alone
      it's been a week, it's been two / I've got nothing else to do`,
    more: `I'd tell you that it snowed today / I'd tell you I'm okay
      I practise in the bathroom glass / I say hello, I let it pass
      I know the way you say hello / you [always] say it high, then low
      I press the first five numbers, right / I do that [almost] every night
      the last time we [both] talked about rain / I'd talk about the rain again
      I could [just] say I've lost a shoe / I could [just] say [that] I miss you
      I know the tone / I know you're home
      what would I say? / it rained all day
      I'll keep it short / that's what I thought
      I count to ten / I count again
      one ring, then two / I think of you
      I'd say hello / I'd say: I know
      I've got nothing new / I just want to talk to you
      your mother picked up / I dropped my cup
      the line is so clear / you could be in here
      I wrote it all down / then I went to town
      I walk around the table / as far as I am able
      I've washed up twice since seven / I'll call you at eleven
      the phone is getting warm / I've held it through the storm
      I've got a joke to tell / you'd finish it so well
      you'll think that someone died / I'll say that I just tried
      I've got a hundred reasons not to call / and none of them is any good at all
      I walk the phone around the kitchen floor / as if you might be waiting at the door
      I'd only want to ask you how you are / and if you ever sold that awful car
      you used to pick it up before it rang / and I could hear the kitchen tap that sang`,
    later: `you called last week, I was in the bath / I ran, I slipped, you would have laughed
      I heard your voice on the machine / it said the words, short and clean
      so now it's your turn, now I wait / I've put the phone beside my plate
      it rang today, I dropped my tea / it wasn't even for me
      you called at one / and I was gone
      you said hello / I said: oh, no
      we talked till four / we'll talk some more
      you rang while I slept / it's the message I kept
      I told you the news / I told you I'd bought shoes
      so I wrote it down instead / it's a letter you never read`,
    turn: `what if you've been sitting there / with your phone, on your kitchen chair
      it's [only] seven numbers long / I can't keep getting it wrong
      if I call you, then you'll know / if I don't, I'll never know
      say something, do / I think it's you`,
    end: `and you pick it up, it's you / and I don't know what to do
      and it's you who called me first / and I'd practised for the worst`, tag: `pick up; hello; only me; are you there; good night` },
  stay: { who: 'you I', is: 'somebody who wanted to go home an hour ago', m: [.3, -.05, .65, 0], at: { thing: `I could [still] show you {}; you haven't seen {} [yet]; stay, and we'll talk about {}`, place: `<stay|sit> [here] with me {}; [just] a little longer {}; nobody will miss us {}`, when: `{}, and you could stay; {}, <don't go|sit down>`, who: `{} won't mind [if you stay]; {} can wait` },
    plain: `you could stay till <ten|two>; you don't have to go <yet|now>; you could miss your bus [again]`,
    after: `and the rain won't stop [for hours] / and the last bus isn't ours
      and your coat's still on the hook / and I won't [even] look
      and the kettle's on again / and it's only five to ten
      and there's cake under a plate / and tomorrow starts at eight
      and I'm not [at all] tired yet / and your hair is [still] wet
      and it's warm in here / and you're sitting near
      and I made the bed / and there's still some bread
      and the moon's too bright / and it's still not night
      and the stars are coming out / and there's nobody about`,
    open: `you've got one shoe on, one shoe off / you look at the clock and cough
      you said [just] one more cup of tea / and that was half past three
      the dishes are done, the chairs are up / there's still a little in your cup
      you say you really have to go / you've said it for an hour or so
      you've got your coat / you've cleared your throat
      you say it's late / the door can wait
      you stand in the door / like an hour before
      it's dark and you're still here / you've finished half your beer`,
    more: `we haven't talked about the sea / we haven't talked about you and me
      I'll find a film we've [both] seen / we'll talk through every scene
      I've got a blanket, I've got bread / forget the thing I [never] said
      the street is wet, the wind is cold / I've got a story you were never told
      your hand is [right here] next to mine / it's been a quarter to one since nine
      sit down again / it's only ten
      one more, just one / then we'll be done
      it's cold out there / come, take the chair
      I'll make us eggs / put up your legs
      the clock is wrong / it won't take long
      don't say good night / leave on the light
      there's rain on the glass / just wait till it's past
      you've got time to try / a piece of the pie
      I put out a chair / I hoped you'd be there
      my feet are like ice / it's warm here, it's nice
      you've only told me half / of why you never laugh
      the others went at nine / and you said: I'm still fine
      I'll make another fire / we'll watch it going higher
      there's half a box of cake / there's rules that we could break
      we could play a game of cards / we could count the passing cars
      I haven't shown you yet / the photos where I'm wet
      you've had your coat on for an hour or more / and still you haven't made it to the door
      there's half a story I forgot to tell / and you're the one who always listens well
      the rain is only just about to start / and I know all the timetables by heart
      you could sleep under my other winter coat / and in the morning I would write you a note
      I'll put the kettle on for one more cup / and we can watch the sun get slowly up`,
    later: `the bus went by without you on / we watched it until it was gone
      you took the other shoe off, too / I saw it, and you knew I knew
      the birds are up, the milk is here / [you're] asleep with a hand behind your ear
      we ate the cake, we broke the plate / it's early now, it can't be late
      you stayed till three / you stayed for tea
      now it is day / you're here, you stay
      we talked the candle down / we heard the waking town`,
    turn: `I don't mean ever, I mean now / I'd say it better if I knew how
      tomorrow's just another day / it'll come here, it knows the way
      if you must go, forget your scarf / then you'll come back, and we can laugh
      I'm not that strong / don't take too long
      what if it's now? / I don't know how`,
    end: `and you've put your shoes by mine / and I think that we'll be fine
      and the last bus goes without / and we turn the big light out`, tag: `not yet; sit down; stay; a while; one more` },
  run: { who: 'we you', is: 'two people who leave town at night', m: [.4, .75, 0, 0], at: { thing: `we'll take {} [and go]; [just] you and me and {}; we won't need {}`, place: `<meet|find> me {} [at four]; I'm waiting {} [with the car]`, when: `{}, and <we're|you're> [already] gone; {}, [and] I've got the car`, who: `<don't|I won't> tell {}; {} won't hear a sound; {} can have my [old] room` },
    plain: `drive until it's <light|blue>; we're not coming back <tonight|this year>; [let's] go before they <know|wake>`,
    after: `and the road is ours till six / and there's nothing here to fix
      and your shoes are on the dash / and we've got a little cash
      and the windows are all down / and there's nobody [left] in town
      and we sing it wrong all the way / and we'll call them [up] on Sunday
      and the sea is four hours on / and by then the stars are gone
      and we don't look back / and the road is black
      and the night is long / and you know this song
      and the tank is full / and the town was dull
      and tomorrow's on the left / and there's half a sandwich left`,
    open: `your window's dark, I throw a stone / come on down, come [down] alone
      [I've] packed a jumper and a light / [I] told my boss I'm sick tonight
      the engine starts the second time / your hand is [already] in mine
      we've talked about this since we were ten / if not tonight, [then] tell me when
      get in the car / it isn't far
      bring what you need / I'll drive, you read
      I've got the keys, I've got a tent / I've got a month of unpaid rent`,
    more: `you read the signs, I hold the wheel / you ask [me] how I really feel
      the radio [just] loves this song / we know the words, we sing them wrong
      we buy two coffees and a pie / he asks where to, we wave goodbye
      the town gets small inside the glass / we count the lights [that] we pass
      your feet are up, your hair is wild / you're laughing like a child
      I've never been this far from home / my mother's ringing on the phone
      turn left, turn right / turn off the light
      no bags, no plan / we're off, we ran
      they won't know where / and we don't care
      the hills go by / the road gets dry
      we eat, we drive / we feel alive
      you hold the map / crumbs in your lap
      we stop for the view / and I look at you
      I'll call them at noon / I'll say: very soon
      you sleep with your head / on my old coat instead
      the bridge has a light / for each mile of the night
      we've got a bag of plums / we're playing drums with our thumbs
      I've never driven fast / the trees are flying past
      you ask me what I'll miss / I say: not much of this
      we've left the lights behind / I hope that they don't mind
      there's music, then there's none / there's only road and sun
      we stop to share a pear / the wind gets in your hair
      we've got the windows down and no idea / of anything beyond the end of here
      you're reading me the names of all the towns / and laughing at the ones with funny sounds
      I left a note beside the kitchen sink / to say we've gone to find some time to think
      the last we saw of home was just a light / that someone should have turned off for the night
      my brother's car has never been this far / and nobody knows yet just where we are`,
    later: `the sky goes grey, the sky goes pink / we stop to hear us think
      we're out of petrol, out of bread / we've never been so far ahead
      the sea was shut, the beach was wet / we haven't seen the sunrise yet
      we found a place with one room free / a bed, a lamp and half the sea
      the sun comes up / we share one cup
      we made it here / we made it, dear
      the car gave a cough / and then it went off
      we slept in the car by the sea / there was sand in the tea`,
    turn: `[and] if we're wrong, we turn around / there's always one more road out of town
      I'm not afraid if you're not afraid / look at all the miles we've made
      what did we leave? A bed, a chair / they'll still be there, they'll still be there
      where are we now? / we're here somehow`,
    end: `and the sea is at the door / and we don't run any more
      and I call them and I say / that we're fine and that we'll stay`, tag: `drive on; we're gone; faster; you and me; all night` },
  meet: { is: 'the day two people met', m: [.75, .35, .3, 0], at: { thing: `you came in with {}; you <dropped|found> {}; you laughed at {}; you picked up {}`, place: `I met you {}; you said <hello|my name> {}; you were standing {}`, when: `{}, and then <you came|we talked>; {}, and you said hello`, who: `I thought you were {}; {} gave me your name; you waved at {}` },
    plain: `say that <again|once more>; I [think I] know you <now|somehow>; well, hello, hello <you|again>`,
    after: `and I [almost] forgot my name / and my tea went cold again
      and I walked into a door / and I'd [gladly] do it once more
      and my ears went [very] red / and I don't know what I said
      and I laughed at my own joke / and [then] your umbrella broke
      and I bought a second bun / and I gave you the bigger one
      and you smiled, and I missed my stop / and I hope it doesn't stop
      and I can't sit down / and I love this town
      and I missed my bus / and they looked at us
      and I dropped my tea / and you laughed at me
      and I told my plants your name / and they haven't been the same`,
    open: `I only came in from the rain / and now I hope [that] it rains again
      [I was] reading the same page all day / you sat down a chair away
      you had ink on your face / you asked me if I knew the place
      it was a Tuesday, nothing much / I gave you change, our fingers touched
      you took my seat / you had wet feet
      you looked at me / I dropped my key
      you asked me for the time / I gave you some of mine`,
    more: `you tell your stories with your hands / and half the room [here] understands
      I wrote your number on my shoe / now I can't walk [too] far from you
      you like your coffee black and sweet / you dance a little in your seat
      you've got a tooth that's not quite straight / I noticed [that] around eight
      you asked me what I do all day / I [mostly] look for things to say
      I told the cat about your eyes / he wasn't [even] surprised
      you talk so fast / the hour went past
      you say my name / it's not the same
      you like my hat / I'm pleased with that
      I wash my hair / I look, you're there
      your hand is warm / we stand in the storm
      we share one cake / I'm wide awake
      I said I could dance / I can't, not a chance
      I bought the same tea / so you'd talk to me
      you said you like rain / I'll never complain
      I read the same line / for the tenth time
      you laugh before the joke / you look like you just woke
      you've got a hole in your sleeve / I hope you never leave
      I said a stupid thing / you wore it like a ring
      you like the end of the bread / you like what I just said
      I've looked you in the eye / I've no idea why
      I forgot which bus was mine / I've been smiling since half past nine
      I only asked you if the seat was free / and now there's someone sitting next to me
      you told me things I didn't want to know / and I forgot I had somewhere to go
      I've walked four times around the block since ten / in case I'd walk right into you again
      you laughed so much you had to hold the wall / and I had hardly said a thing at all
      I told my friends that it was nothing much / and put the milk in with the plates for lunch`,
    later: `your toothbrush stands right next to mine / I look at them all the time
      you met my friends, you learned their names / you lost at all their silly games
      we took the long way round the lake / we got lost, and not by mistake
      you cooked for me, you burned the rice / I ate it all, I ate it twice
      it's six weeks now / I don't know how
      I met your dad / he's not so bad
      you left me your key / beside the tea
      now you know where the cups are / now you know I can't play guitar`,
    turn: `I'm not the kind who falls like that / I'm [more] the kind who holds your hat
      what if I'd [only] stayed at home / I'd be there now, and fine alone
      slow down, I tell my silly feet / they're halfway [down] across the street
      is this a dream? / we've got ice cream`,
    end: `and you know my name by heart / and we're back here at the start
      and you've got a key of mine / and you're late, and that is fine`, tag: `hello; it's you; oh my; just like that; and you` },
  home: { who: 'you I', is: 'a visit to the house where the singer grew up', m: [.15, -.3, .2, 0], at: { thing: `you still have {}; you <had|lost> {}; you never threw out {}; you kept {} [for me]`, place: `we used to hide {}; you still wait for me {}`, when: `{}, and <I'm|we're> home [again]; {}, and the lights are on`, who: `you [still] talk about {}; {} still ask[ed] for me` },
    plain: `I'm only home for a <week|while>; don't get up, it's only <me|rain>; it's good to hear the <stairs|gate>`,
    after: `and the door [still] sticks a bit / and your chair is where you sit
      and you say that I've got thin / and you won't let the cold in
      and the clock is five minutes slow / and you say you already know
      and the dog is old and grey / and he knows me, anyway
      and my room is full of wool / and the fridge is [always] full
      and I'm still there on the wall / and I was never very tall
      and the stairs still creak / and we hardly speak
      and the soup is hot / and I eat the lot
      and you've gone quite grey / and you look away
      and you cut my sandwich small / and you don't ask me at all`,
    open: `you're at the door before I knock / you've been looking at the clock
      I count the houses to the bend / there's a yellow light on at the end
      I bring [you] flowers, you bring a chair / you say there's something in my hair
      the hedge is cut, the gate is green / the cleanest windows I've ever seen
      the gate still sticks / I'm in by six
      it smells of rain / I'm home again
      the bus stops at the school / the air is wet and cool`,
    more: `we eat too early, eat too much / you warm the plates [up] to the touch
      you keep my letters in a tin / you keep the string that they came in
      you tell me who has died this year / you say: it's good you're here
      you ask me if I'm eating well / I say I am, but you can tell
      we watch the news, you shake your head / you fall asleep, I go to bed
      my bed is short, the sheets are thin / I'm twelve years old from feet to chin
      the tea is strong / you hum along
      you've kept my bed / it's blue, not red
      you ask, I lie / you know, you sigh
      the clock is loud / you're still so proud
      you've moved my chair / it's still right there
      I ask how you are / you ask: how's the car?
      you cook what I ate / when I was eight
      you point at the tree / it's as old as me
      there's frost on the path / you've run me a bath
      you talk about the neighbours / you cut the evening papers
      there's a cake under a cloth / there's a very tired moth
      you've kept the broken clock / you've kept my other sock
      I sit in the smaller chair / my knees are everywhere
      we talk about the weather / we do the beans together
      my name's inside the door / as high as it was before
      you've kept my room the way it was at ten / and I'm too tall to sleep in there again
      you're always at the window when I leave / and always find a thread upon my sleeve
      we walk the dog as far as the old mill / and talk about the neighbours on the hill
      you ask me if I'm warm enough in there / and put another blanket on the chair
      the photo on the stairs is still of me / with both my hands around a Christmas tree`,
    later: `on Sunday I pack up my bag / you've washed my shirt, you've sewn in a tag
      you stand and wave until I'm small / I know you're waving after all
      there's soup for three days in a jar / it rolls around the car
      this time you didn't hear me knock / asleep beside the kitchen clock
      I have to go / I know, you know
      you give me jam / that's who I am
      you don't hear so well / I still ring the bell
      next time I'll stay for longer / the tea gets even stronger`,
    turn: `one day I'll come, the light will be out / that's not a thing we talk about
      you're getting smaller, so is the hill / I hope that some of it stays still
      I never say it, nor do you / we dry the plates, that's what we do
      I'm grown, I'm old / you say: don't catch cold`,
    end: `and the bus is at the gate / and you tell me that it's late
      and you're smaller than before / and you're waving from the door`, tag: `I'm home; come in; just me; sit down; I know` },
  dance: { who: 'we you', is: 'a dance floor, and a week that can wait outside', m: [.45, .85, -.1, 0], at: { thing: `we dance around {}; leave {} at home; forget about {}`, place: `we're dancing {} <tonight|again>; we're dancing {}; nobody stands still {}`, when: `{}, and <I'm|you're> still dancing; {}, [and] nobody goes home`, who: `{} can dance; I'll dance with {}` },
    plain: `don't <stop|think>, just move; one more song, [and] then one <more|more song>; move until it's <light|gone>`,
    after: `and my shoes are in my hand / and we don't need to understand
      and my shirt sticks to my back / and my coat is on the rack
      and the floor is warm like bread / and there's nothing in my head
      and there's glitter in your hair / and there's more of it everywhere
      and the bass is in my knees / and we do just as we please
      and tomorrow isn't real / and I know just how you feel
      and my feet are sore / and I want some more
      and it's much too loud / and we are the crowd
      and my hands go up / and I've lost my cup
      and the week falls off my back / and the whole room's painted black`,
    open: `[I've had] a week that wouldn't end / I left it outside with a friend
      we stood for an hour in the cold / he looks at me and says: how old?
      I said I'd only stay for one / that was before it had begun
      you pull me in, you know the way / I don't hear anything you say
      we're in at ten / we're ten again
      the door swings wide / we go inside
      we came in out of the rain / we won't go out there again`,
    more: `a stranger smiles and moves aside / there's room enough for what's inside
      [I] lost my friends, [I] found them again / we jump like we're all [nine or] ten
      my phone is dead, my hands are free / nobody's looking at me
      the lights go red, the lights go blue / they go right over me and you
      your elbow's in my ear, that's fine / the next song is yours and mine
      the room goes up, the room comes down / the loudest heart in [this] town
      turn round, turn round / I love this sound
      one two, one two / I look at you
      you jump, I jump / the walls go thump
      no names, no plans / just shoes and hands
      my heart goes fast / the week is past
      left foot, right foot / that's all, that's good
      there's sweat on the wall / and I love you all
      I don't know your name / I love you the same
      my feet know a song / that's seven hours long
      I can't hear a word / but I think that you heard
      I've got no words at all / I'm dancing with the wall
      you do a thing with your feet / that isn't on the beat
      somebody's lost a shoe / somebody's dancing in two
      the smoke is pink and blue / I think I stepped on you
      we're one big animal / with a hundred arms in all
      I paid eleven pounds / to walk around these sounds
      my boss is over there / he's waving, I don't care
      I came here with a head so full of rain / and now I can't remember even my name
      there's someone with a whistle in the crowd / and everything I think of is too loud
      the whole room's breathing in the same red light / and no one has to be themselves tonight
      we've been here since the middle of last week / or that's how long it's been since I could speak
      I don't know what the words are all about / but I know where to put my hands and shout`,
    later: `it's four o'clock, my ears still ring / we walk home slowly and [we] sing
      they turn the lights on, we look old / we share one coat against the cold
      the floor is swept, the cups are swept / we danced it out while others slept
      the sun's come up behind the shops / my feet go on long after it stops
      the sun is up / I found my cup
      the last song ends / we're all good friends
      the street is so white / it hurts after night
      we're eating chips at five / we're tired and we're alive`,
    turn: `[and] everything I had to say / went through my feet and went away
      be sad tomorrow, not right now / your body knows it, it knows how
      hold on to me, I'll hold on to you / that's all there is to do
      I've got no breath / I've got some left`,
    end: `and the lights are coming on / and we sing when the song is gone
      and we're out, and it is day / and my feet still want to play`, tag: `all night; keep on; come on; once more; again` },
  sorry: { is: 'an apology that takes more than one try', m: [-.3, .05, .5, 0], at: { thing: `it was never about {}; it wasn't {}; I'll give you back {}`, place: `I <said|heard> it {}; you left me [standing] {}; I [still] hear it {}`, when: `{}, and you won't look at me; {}, and <I was wrong|you knew it>`, who: `{} heard it all; I [even] told {} I was wrong; {} heard me` },
    plain: `I take it <back|all back>; I didn't <mean|think> it [like that]; I was wrong, [I was wrong,] <you know|I know>`,
    after: `and it came out [much] too loud / and I'm not [very] proud
      and you folded up the chair / and you left me standing there
      and I bought the wrong [kind of] flowers / and I walked around for hours
      and I'd say it better now / and I don't know [quite] how
      and you only gave a nod / and the quiet here was odd
      and I know, I know / and you let it show
      and the soup went cold / and I'm far too old
      and you left the room / and I took the broom
      and you said that you don't mind / and I know you're being kind`,
    open: `my mouth was quicker than my head / you heard the thing I said
      we did the dishes side by side / you washed, I broke one, then you cried
      it was a joke, a stupid one / I saw your smile, and then it was gone
      you took your pillow down the stairs / I heard you move the [kitchen] chairs
      I slammed the door / I'm not ten any more
      we had a fight / it was late that night
      I said it at the table / as loud as I was able`,
    more: `I wrote a note, I made it short / it's [much] harder than I thought
      I practised sorry in the car / it sounds [much] better from afar
      you say it's fine, you say it flat / I know you, it's not fine like that
      I always want the final word / the smallest one is the one you heard
      I could blame work, I could blame rain / I'd only do it all again
      I heard it, too / it isn't true
      I'll wash, you dry / I'll ask you why
      don't close the door / I'll say it once more
      I know that face / I know my place
      it's not your fault / I pass you the salt
      I said it to hurt / it did, and it worked
      you look at the floor / you've looked there before
      I washed all your socks / I wound all the clocks
      there's tea by your door / I'll leave you some more
      you wash the same plate twice / you're only being nice
      I walked around the park / I walked until the dark
      I made it sound like you / I knew it wasn't true
      I'd rather that you'd shout / I'd rather get it out
      there's no good way to start / I've learned the wrong half by heart
      I've cleaned the kitchen floor / I've cleaned it twice before
      I've gone through every word I said since then / and wish that I could say them all again
      you hung your coat as far away from mine / as anybody could and still be fine
      I thought that I was only being smart / and not that I was taking you apart
      I'd like to say it was the wine that spoke / but I was wide awake, it was no joke
      I've cooked the only thing that I can make / and set it down beside you by mistake`,
    later: `you put two cups out, not just one / I thought: perhaps the worst is done
      you laughed at something on TV / and for a second you looked at me
      you moved your bag to make some room / we sat like that all afternoon
      [it's] three days of please and pass the salt / you know it, too, it's [all] my fault
      you touched my sleeve / you didn't leave
      you said: I know / you let it go
      you asked for the bread / it's the first thing you said
      you left the light on for me / I came in, very slowly`,
    turn: `you don't have to say it's all right / just be angry here tonight
      I'm bad at this, I always was / you ask me why, I say: because
      one word, just one / it can't be undone`,
    end: `and you laughed, and so did I / and I didn't ask you why
      and you pass me back the salt / and you say it's no one's fault`, tag: `I'm sorry; I know; my fault; you know; again` },
  lost: { who: 'you I', is: 'somebody who has died, and the small things they left', m: [-.65, -.55, .35, 0], at: { thing: `I <found|lost> {}; I found {} in your drawer; I [still] have {} you gave me; nobody [here] touches {}`, place: `I thought I saw you {}; I [still] talk to you {}`, when: `{}, the way you liked it; {}, you'd have <laughed|smiled>`, who: `{} sent a card; {} still ask[ed] for you` },
    plain: `I [still] save you the good <seat|chair>; you'd have <liked|loved> today; I'll tell you when I get <home|there>`,
    after: `and the garden's doing well / and there's so much I could tell
      and I know that you're not there / and I [still] pull out your chair
      and I say your name out loud / and there really was a crowd
      and I kept your reading glass / and I let the hours pass
      and nobody laughs like you / and I [still] half expect you to
      and the light is low / and I let it go
      and your cup is dry / and I don't ask why
      and it's quiet now / and I don't know how
      and I say it to the tree / and it says it back to me`,
    open: `they gave your things back in a bag / your watch still going, with a tag
      the whole street came, they wore their best / they said that you're at rest
      your coat's still hanging in the hall / your hat [still] fits me, after all
      I've got your voice still in my phone / you're saying [that] you'll be late home
      your chair is bare / your hat's still there
      it was half past nine / the day was fine
      the phone rang very late / the kettle had to wait`,
    more: `I wind the clock, you showed me how / I think it's my job now
      I make your soup, I get it wrong / I leave the salt in [much] too long
      your roses came up all the same / nobody told them, they just came
      I laugh at jokes you used to tell / I tell them now, but not as well
      the dog looks up at every car / he doesn't ask me where you are
      I hum your song / I get it wrong
      I kept your pen / I write again
      your boots, your bag / your name on the tag
      I say good night / I leave a light
      we talk at three / just you and me
      I feed the birds / I know the words
      you'd know what to do / I'd only ask you
      I saw a man's coat / a word stuck in my throat
      I still know the way / you'd start off a day
      I kept the last page / you'd laugh at my age
      I found your shopping list / tea, string, a thing I missed
      I wear your winter socks / I've stopped one of the clocks
      your glasses on the shelf / still look a bit like yourself
      they say that it gets small / it doesn't get small at all
      I cook enough for two / I eat the half for you
      I know which chair was yours / I still oil all your doors
      I still know every step you used to take / and put the kettle on for you by mistake
      your number's in my phone and it can stay / I nearly called it up the other day
      we gave your winter things to number nine / and now I see your jumper on the line
      you'd laugh at how we carry on down here / and ask who's eaten all the cheese this year
      there's someone else's curtains on your wall / and someone else's children in the hall`,
    later: `it's been a year, the days got light / I slept right through last night
      the baby has your nose and chin / she laughs and lets the whole world in
      I gave your books to those who read / I kept the one on growing seed
      I didn't think of you till ten / I felt so bad, I thought of you then
      the snow came late / I cleared the gate
      I laughed today / you'd say: okay
      I planted a tree / where you used to be
      the tree you planted grew / it leans the way you do`,
    turn: `if there's a place, I hope there's tea / I hope you save a chair for me
      I don't believe [that] you can hear / I [only] say it in case you're near
      it doesn't stop, it just gets slow / I dig the garden, I clear the snow
      wherever you are / it's not too far`,
    end: `and the baby laughs like you / and I think you'd like it, too
      and I said your name today / and it didn't hurt to say`, tag: `good night; you know; sleep well; I know; all day` },
  awake: { is: 'a night without sleep', m: [-.4, -.2, .25, .35], at: { thing: `I keep thinking of {}; I <can|still> hear {}; {} won't let me sleep`, place: `I'm [lying] awake {}; somebody's walking {}`, when: `{}, and <I'm|who's> still up; {}, [and] I'm counting [again]`, who: `{} can't sleep [either]; I [lie here and] think of {}` },
    plain: `go to sleep, go to <sleep|bed>; is anybody else <awake|up>; I'll be fine <tomorrow|in the morning>`,
    after: `and the ceiling has a crack / and it's always looking back
      and I [still] hear my own heart / and I take the day apart
      and I know the sheep by name / and they know me just the same
      and the fridge begins to sing / and I think of everything
      and the tap has got a drip / and my thoughts begin to slip
      and it's two, it's three / and it's only me
      and the dark is loud / and it draws a crowd
      and I turn again / and it looks like rain
      and tomorrow wants me bright / and I've used up all the night`,
    open: `it's ten past three, it's four past three / the numbers glow, they look at me
      a car goes by, it drags its light / across my wall and out of sight
      I've had the milk, I've heard the rain / I've read the same [old] page again
      next door they argue, then they don't / I say I'll get up, then I won't
      I close my eyes / I count some flies
      the house is dark / the dogs all bark
      I went to bed at ten / and here we are again`,
    more: `I think of something I said in school / I was nine, and it [still] feels cruel
      did I lock up? I go to see / the door looks just as tired as me
      I make a list of what to do / I cross things out, I add a few
      the moon is on the bathroom floor / I never noticed it before
      what if the rent, what if the bill / what if I'm only standing still
      a door, a car / a bell, too far
      I drink, I lie / I wonder why
      left side, right side / my eyes are wide
      did I say that? / where is my hat?
      one more hour / I hear the shower
      my feet are hot / my head is not
      the clock in the hall / has it in for us all
      I hear someone cough / and a light going off
      I'm writing a speech / for a man on a beach
      I turn on the tap / I look at the map
      I've heard the last bus go / I've counted every toe
      I've got a song in my head / it's about a man made of bread
      the rain is at the door / it's never knocked before
      I think of every name / I ever got wrong, with shame
      I'll paint the kitchen green / I'll wash the washing machine
      the stairs have got a sound / of someone walking round
      the street lamp draws the window on the wall / and nothing's wrong with anything at all
      I turn the radio down till it's a sound / like someone walking over frozen ground
      I've sorted out the world by half past four / and in the morning I don't know it any more
      the people on the night bus going by / are all awake as well and don't know why
      I hear the trains come in from far away / and each of them is bringing me the day`,
    later: `the birds begin, the sky turns grey / I'm tired now, and now it's day
      the paper hits the neighbour's mat / I've never been so glad of that
      I fell asleep on the kitchen chair / I woke with butter in my hair
      the bus is taking people in / I brush my teeth, I let it begin
      I hear them sing / the first bells ring
      I sleep at last / the night went past
      the milk's on the step / and I haven't slept
      the window's going white / I think I've beaten the night`,
    turn: `and everyone's a house like this / with one light on for what they miss
      the night is long, it isn't deep / I almost touched the edge of sleep
      it's just a night / it's just a light`,
    end: `and the milk is at the door / and I don't mind any more
      and I hear the first bus go / and I sleep, for all I know`, tag: `still awake; all night; by now; again; it's late` },
  wrong: { who: 'they you', is: 'a house where something is not as it was', m: [-.4, .1, -.2, .9], at: { thing: `who <moved|took> {} [again]; I never had {}; {} was warm`, place: `there's a door {}; there's someone [else] {}; I've been {} before`, when: `{}, for the second time; {}, [and] nobody blinks`, who: `{} <knew|forgot> my name; you're not {}; {} won't look at me` },
    plain: `this is not my <house|street>; I think we've done this <before|today>; don't turn on the <light|tap>`,
    after: `and the clocks don't [all] agree / and the mirror's late for me
      and the stairs go one too far / and I don't know whose shoes these are
      and the birds don't make a sound / and they're sitting on the ground
      and the phone had my own voice / and it didn't sound like a choice
      and the road goes back to here / and it's been the same [old] year
      and it's not my hand / and they all just stand
      and the light's too green / and I've never been
      and there is no sea / and they look at me
      and the bath is full of sand / and you're holding someone's hand`,
    open: `I came home and the lights were on / dinner was warm, the table gone
      the man next door has waved since noon / he'll have to put his hand down soon
      my key still fits, the hall is blue / it was green, and you know it, too
      there's someone sitting in my chair / they've got my hands, they've got my hair
      I came in late / two forks, one plate
      the phone rang twice / the voice was nice
      I've lived here all my life / they ask about my wife`,
    more: `I wrote a note so I would know / it says: go home. It says: don't go
      the cat won't come into this room / she sits out there and looks at the broom
      I asked the way, they pointed down / there never was a hill in town
      they always laugh a bit too late / they leave the same thing on the plate
      I count the steps, there's always one / I didn't count when I was done
      the photograph has one face more / it wasn't there the day before
      the milk is black / it won't go back
      who wrote this down? / who moved the town?
      it's always four / there's still no door
      they smile, they stare / I'm not all there
      my coat is wet / it hasn't rained yet
      I say my name / they say the same
      there's a chair in the tree / and it's looking at me
      the lift has a floor / that wasn't before
      the stairs have been swept / by someone who wept
      you say it's all right / you said it last night
      the light beneath the door / was never there before
      my sister rang to say / she's only eight today
      the postman brings me stones / he asks about my bones
      the trees have turned around / they're growing underground
      the numbers on the doors / have all been changed to yours
      we've had this talk before / you said a little more
      the woman in the picture in the hall / was never looking at the door at all
      they've put the same two people in the street / and both of them have got somebody's feet
      I asked the man to say what day it was / he smiled at me and answered with: because
      I found a room I'd never seen before / with all my letters lying on the floor
      there's someone singing underneath the floor / the song I haven't finished yet, and more`,
    later: `today I found the door was small / tomorrow there's no door at all
      I called my number, I picked up / I heard me putting down my cup
      the man next door came in for tea / he's nice, he looks a lot like me
      they know my name down at the shop / I never told them, and they won't stop
      I've locked the door / I locked it before
      the clock runs back / I try to pack
      they've moved the whole town / an inch further down
      I've met the other me / he hasn't paid for tea`,
    turn: `perhaps it's me, perhaps I'm wrong / perhaps I've been here all along
      there is a reason, I'm sure it's fine / that's the third time I've used that line
      don't tell them, please / they've got the keys`,
    end: `and the man next door is me / and he's asking me for tea
      and I've always lived in here / and you'll come and see, my dear`, tag: `look up; who's there; again; not me; don't look` },
  done: { who: 'you I', is: 'leaving somebody, and taking the good pans', m: [.1, .7, -.2, 0], at: { thing: `you can <keep|have> {}; I only want {}; I'm taking {} [and the cat]`, place: `I left your keys {}; I won't wait {} [any more]`, when: `{}, and I'm <out the door|not coming back>; {}, [and] I'm not [even] sorry`, who: `go and tell {}; {} can wash your shirts` },
    plain: `I'm not <waiting|sorry> any more; watch me walk out that <door|gate>; that was the <last|only> time`,
    after: `and I'm taking the good pans / and I've made some other plans
      and there's nothing to discuss / and I'm already on the bus
      and I've cut off all my hair / and it's lighter everywhere
      and you'll find the bread and tea / and you won't be finding me
      and I feel about ten feet tall / and I took us off the wall
      and I slept so well / and you couldn't tell
      and I don't look back / and my boots are black
      and it's not your fault / and I took the salt
      and you'll have to cook alone / and you'll have to find the phone`,
    open: `you were late for the last time / the dinner's yours, the keys are mine
      I learned your steps, I learned your knock / I paid a man, he changed the lock
      you always said I'd never go / well, look at me out in the snow
      I packed up seven years in one / small case, and it was quickly done
      you're late, I'm done / it's half past one
      I packed at ten / I won't unpack again
      the taxi's at the gate / and this time you can wait`,
    more: `you called me dear, you called me late / you never once picked up a plate
      my friends all said [that] you're such good fun / I [guess I] met the other one
      I used to whisper in my house / I play it loud now, I wake every mouse
      you'll say I'm cold and I'm unfair / you'll say it to an empty chair
      I'm not a door, I'm not a mat / I've got a name, remember that
      no more, no less / it's your own mess
      don't call, don't write / I sleep at night
      my name, my street / my own two feet
      I fix the light / I do it right
      you never asked / I wore a mask
      you shout, I hum / the bus has come
      I took down the blinds / I've made up my mind
      I've got my own lamp / my own kind of damp
      you said I'd be sad / I've never felt so glad
      I whistled all day / there's no one to say
      I gave you seven years / you gave me souvenirs
      you never learned my song / you hummed it, you hummed it wrong
      you liked me best asleep / I'm done with counting sheep
      I'm taking back my name / I'm not the one to blame
      the cat is on my side / she's seen how hard I tried
      I've thrown the flowers out / I know what you're about
      I've put your records out beside the gate / and you can have the table and the plate
      you never asked me once in all that time / which half of all those evenings had been mine
      I've got a ticket and a change of clothes / and no idea how the river goes
      I used to make myself as small as that / and now I need a bigger kind of flat
      you'll say you never saw it coming round / I said it every day without a sound`,
    later: `I've got a room, it's got a door / I eat my breakfast on the floor
      you wrote to me, you spelled it wrong / the letter was [three pages] too long
      I saw you once across the street / I kept on walking to the beat
      some nights I miss it, just a bit / then I remember all of it
      I bought a bed / I've painted it red
      I sing off key / it's fine by me
      you asked for the chair / I said it's not there
      your picture's on the floor / I don't step round it any more`,
    turn: `I could have shouted, made a scene / I left the flat, I left it clean
      I don't want half, I don't want we'll see / I want the whole of it, and that's me
      I wished you well / I rang the bell`,
    end: `and I've painted every wall / and I don't miss you at all
      and I've got my own front door / and I'm no one's any more`, tag: `I'm gone; no more; goodbye; that's all; not me` },
  better: { is: 'feeling a little better than last week', m: [.55, -.05, .15, 0], at: { thing: `I [finally] <fixed|found> {}; today I [even] washed {}; I don't need {} [now]`, place: `I can breathe {}; I [even] sang {} [today]`, when: `{}, and I got up; {}, [and] it's <not so bad|a good day>`, who: `I said hello to {}; {} said I look well` },
    plain: `it's getting <easier|lighter> now; one foot, then the <other|next one>; I think I'll be all right <today|now>`,
    after: `and I opened up the blinds / and I don't mind what it finds
      and the bread [just] tastes like bread / and I [even] made the bed
      and the phone is just a phone / and I like it here alone
      and I bought a yellow plant / and it's growing on a slant
      and nobody had to say / and I noticed it was May
      and I sat outside and ate / and I wasn't [even] late
      and I'm up by nine / and the day is mine
      and it didn't rain / and I'd do it again
      and I breathe in slow / and the day can go
      and the lady with the dog / said good morning in the fog`,
    open: `I got up before the bell / I had no dreams [that] I need to tell
      I walked down to the box today / last week that was a long, long way
      I washed up every cup I own / I stood there proud, alone
      there's sun on the kitchen floor / I'm sure it was there before
      I'm up, I'm dressed / I did my best
      the snow has gone / I put shoes on
      I opened up the door / the street was there, like before`,
    more: `I used to count up all the days / now they go by in their own ways
      I don't say much, I take my time / I take the stairs, I like the climb
      my hands are steady, they're quite still / I put a candle on the sill
      my friend came round, we didn't talk / we took a slow and stupid walk
      it's not a mountain, it's just a hill / I'm slow, but I'm not standing still
      I eat, I walk / some days I talk
      one step, one stone / I'm not alone
      I cut my hair / I'm out, I'm there
      it's not all fine / but it's all mine
      I sleep at night / I sleep all right
      I call my friend / we talk to the end
      I bought the good bread / I ate it in bed
      I went to the sea / it didn't need me
      I asked for a chair / and somebody was there
      I said it out loud / alone in a crowd
      I thought I'd stay in bed / I put my shoes on instead
      the soup I made was bad / it's the best soup I've had
      I wrote a list of three / and one of them was tea
      I haven't cried since May / I noticed it today
      I answered when it rang / I heard myself, and I sang
      I said good day to a tree / it said good day to me
      I walked the long way home to see the trees / and nothing hurt me but my silly knees
      I bought myself a coat that's much too green / the greenest coat that anyone has seen
      I used to lie and listen to the rain / and now I'm out and getting wet again
      I told my sister that I'd slept till eight / she said that it was time and I was late
      the world is just as heavy as before / but now I know which side to hold the door`,
    later: `some days I [just] forget to check / if the stone's still round my neck
      I laughed today, it came out wrong / I hadn't used it for so long
      the plant has got a second leaf / I'm proud of it beyond belief
      I wore the red shoes down the street / for no reason, just for my feet
      I sang today / the whole long way
      I swam, I froze / I can feel my toes
      I sat in the sun / I wasn't the only one
      I walked up to the top / I didn't need to stop`,
    turn: `and if it comes back, let it come / I [will] know where it's coming from
      it didn't leave me in one go / it went away the way of snow
      not yet, not quite / but it's getting light`,
    end: `and I've put away the stone / and I'm fine here on my own
      and the plant has grown too tall / and I've moved it down the hall`, tag: `day by day; good morning; I'm fine; for now; today` },
  friends: { who: 'we you', is: 'old friends, and what they got away with', m: [.3, .3, .2, 0], at: { thing: `we never paid for {}; you still have {}; we swore on {}`, place: `we were <kings|young> {}; we slept {} [once]; we grew up {}`, when: `{}, and we were nineteen; {}, [and] nobody <slept|knew>`, who: `{} never caught us; we ran from {}` },
    plain: `we had nothing to <do|say>; nobody told us [that] it was <over|good>; do you remember <that|when>`,
    after: `and your brother had a car / and we never got [very] far
      and we had a leaking boat / and we shared a winter coat
      and we knew it all by heart / and we laughed at the saddest part
      and the summer had no end / and you were my [oldest] friend
      and our mothers never knew / and I won't tell them, will you?
      and you stole a sign / and the fault was mine
      and it wasn't bad / and we laughed like mad
      and the night was warm / and we watched the storm
      and the moon was twice as big / and I wore your mother's wig`,
    open: `[I] found a photo in a book / we thought we had a dangerous look
      you haven't changed, we [always] say / we've both got glasses, both gone grey
      we met at one, it's half past four / they're putting chairs up by the door
      here's you, here's me / we're twenty three
      you've lost some hair / I've lost my share
      you're standing at the bar / I'd know you from afar`,
    more: `you drove, and I was sick on the seat / you walked me home in [your] bare feet
      we dyed our hair, it turned out green / the best hair [that] the school had seen
      we had a band, we had a gig / your uncle's shed, it wasn't big
      you said you'd live beside the sea / you said you'd live next door to me
      I broke my arm, you took my bag / you wrote your name and drew a flag
      we had no money / it was so funny
      you sang too high / you made us cry
      we swam at night / you held the light
      you broke my chair / I cut your hair
      we slept in a tent / we never paid rent
      we wrote on the wall / it's there, after all
      we jumped from the pier / you held on to my ear
      we sat by the stream / we shared an ice cream
      you taught me to lie / with a look in my eye
      we had one pair of skates / we shared them with your mates
      your mother gave us soup / she called us that stupid group
      we painted someone's gate / we thought that we were great
      you said you'd marry a star / you married a man with a car
      we lay down on the hill / a part of us lies there still
      you told me that you'd fly / you climbed the roof in July
      we never had a thing to do all day / and did it till the light had gone away
      you held the ladder while I climbed the wall / and that's the story of us, after all
      we said we'd all be famous by the spring / and none of us could play a single thing
      your father shouted at us from the car / and we just lay there counting every star
      I still have got the key to your old flat / and you have still got half of my good hat`,
    later: `one has a farm, one has twins / one only calls me when his team wins
      now we talk of knees and sleep / we make the plans we never keep
      there's one of us who isn't here / we leave a chair, we buy him a beer
      we say: next month. We know how it goes / we hug too long in winter clothes
      you have a child / she's just as wild
      I've got bad knees / you've got some bees
      you're bald as an egg / I've got a bad leg
      we still know how it goes / we sing it through the nose`,
    turn: `if I could have one day again / I'd take a dull one, us at ten
      we thought that life was further on / it was right there, and then it was gone
      don't be so long / come, sing that song`,
    end: `and there's one chair no one took / and we smile and we don't look
      and we'll do this every year / and next time we'll all be here`, tag: `my friend; those days; back then; you and me; oh, well` },
  small: { who: 'you I', is: 'two people, a kitchen and no plans', m: [.65, -.3, .6, 0], at: { thing: `you went and <bought|found> {}; we've got {} [now]; you're in love with {}`, place: `[just] you and me {}; you fell asleep {}`, when: `{}, and we're <still|back> in bed; {}, [and] there's nowhere to be`, who: `you wave at {}; you sing like {}` },
    plain: `this is all I <want|need>; there's nowhere I need to <be|go>; you and me and a pot of <tea|soup>`,
    after: `and the window's full of steam / and you tell me your [whole] dream
      and you've burned the toast again / and we're reading until ten
      and your socks are never a pair / and your crumbs are everywhere
      and we argue who gets up / and we share the bigger cup
      and the rain can have the street / and I've got your cold feet
      and your hair's a mess / and I love it, yes
      and we've got no plans / and you hold my hands
      and you're half asleep / and the snow is deep
      and the neighbours start to sing / and we don't do anything`,
    open: `you sing while you brush your teeth / I hear the tune [from] underneath
      the kettle clicks, the cat wants out / you know what every sound's about
      there's paint on your nose, there's paint on the stairs / we've got two rooms and we've got three chairs
      you're up, I'm not / you fill the pot
      the rain comes down / we don't need the town
      it's Sunday and it's ten / you've gone to sleep again`,
    more: `you like the crossword, I like the rest / you like the hard ones best
      you point at every dog we meet / you stop in the middle of the street
      you buy me plums, a bag of nine / there's four left when you say they're mine
      we've got a shelf that isn't straight / we've lived with it since ninety eight
      I know the way you turn the page / I could watch it for an age
      you burn the rice / you say: it's nice
      you steal my socks / you wind the clocks
      I like your nose / I like your toes
      you read, I knit / you move a bit
      one chair, one lap / the cat's asleep on the map
      you hum, I dry / we share the pie
      we've nothing to say / we say it all day
      you warm up my side / before I'm inside
      you leave me the pear / you say it's not there
      we talk about rain / then we talk about rain
      you've drawn me on the bill / I look a little ill
      we've got a plant that's dead / we water the chair instead
      you dance with the wet broom / you dance it round the room
      I've seen you lose your keys / I've seen you shout at the peas
      we've got an hour to kill / we've got the window sill
      you tell me what you've read / with your cold feet in my bed
      you read me all the weather for the week / and neither of us really has to speak
      there's nothing on and nowhere we should be / and someone's left a biscuit out for me
      you always leave a little in the cup / and I'm the one who has to wash it up
      we've had the same old quarrel since last May / about who gave the other chair away
      I put my feet on yours beneath the chair / and you pretend that you don't know they're there`,
    later: `we've had that sofa all these years / it's had our dinner, had our tears
      you're going deaf in your left ear / I say: I love you. You say: where?
      you fell asleep, your book fell, too / I kept the page for you
      the plums are gone, the summer's through / I'd do it all again with you
      ten years, one bed / it's enough, you said
      we've both gone grey / it's Saturday
      you still take the sheet / I still take the heat
      we've worn a path, I see / from your chair to the tea`,
    turn: `if someone asks me: what did you do? / I'd [have to] say: I had tea with you
      nobody will put us in a book / come here, it's snowing, look
      that's all, that's it / come, sit a bit`,
    end: `and we're old and it's still you / and you've burned the toast black, too
      and the snow has closed the street / and I've still got your cold feet`, tag: `come here; good morning; just us; that's all; with you` },
  wait: { is: 'waiting for somebody who may still come', m: [-.1, -.25, .2, .1], at: { thing: `I'll keep {} for you; I brought {} [for you]; I'm holding {}`, place: `I'll <wait|be> [there] {}; you said you'd be {}; I've kept a seat for you {}`, when: `{}, and <you're not|nobody's> here yet; {}, [and] I'll wait [some more]`, who: `{} said [that] you'd come; I took {} for you` },
    plain: `you said you'd be here by <five|dark>; any minute <now|then>; perhaps you took the <other|long> way`,
    after: `and my tea has gone cold / and I'm getting [rather] old
      and I've read the menu twice / and the rain has turned to ice
      and every coat is you / and then it's someone new
      and I've kept the window seat / and I'm watching people's feet
      and the waiter's on my side / and I think [that] he has cried
      and the rain comes in / and the soup is thin
      and it isn't you / and it's half past two
      and I paid for tea / and they look at me
      and the clock has got two hands / and it never understands`,
    open: `I wore the shirt you said was good / I stood right where you said you would
      I came too early, I always do / so half the wait is not on you
      the rain came down, I stood in the door / I never looked at rain before
      I'm at the door / I'm here since four
      I got here first / that's not the worst
      the table is for two / I've told them about you`,
    more: `a bus pulls in, a bus pulls out / there's nobody [on it] to think about
      I think of what I'm going to say / I throw the good lines [all] away
      the big hand drops, I look at the door / I said I'd go at four
      a child looks at me with her balloon / I tell her you'll be here [very] soon
      perhaps your phone fell in the sink / perhaps it's not [quite] what I think
      a car goes past / it goes too fast
      my hands are cold / my news is old
      I stand, I sit / I hum a bit
      it's five past three / where can you be?
      is that your hat? / no, not like that
      they bring the bill / I'm sitting still
      I've counted the tiles / I've practised three smiles
      a man with your hair / sat down over there
      I order again / I say: around ten
      I know every spoon / I'll see you soon
      I've folded up a boat / out of a parking note
      the man is mopping round / my feet without a sound
      I've said you must be near / since quarter past last year
      I know you're always late / I like to sit and wait
      the candle's had enough / I've eaten all the good stuff
      I practise: there you are / I look at every car
      I've watched that door for half the afternoon / and every time it opens it's too soon
      I told the waiter you'd be coming late / and now he's put a candle by your plate
      there's somebody who walks the way you do / and I've been waving, but it isn't you
      I've made up all the reasons you could give / like snow or that you don't know where I live
      the last time I was waiting here for you / the paint was wet and all the chairs were new`,
    later: `it's dark, they've turned on all the lights / I've seen you a hundred times tonight
      the child has gone, the balloon's still there / I've tied it to your chair
      they're closing up, they're very kind / they sweep the floor, they say they don't mind
      they stack the chairs / nobody cares
      the lamps go out / I look about
      I folded the map / I put on my cap
      it's raining on my hat / I've thought of this and that`,
    turn: `and then a hand is on my sleeve / you're out of breath, you say: don't leave
      I could go home, I know I could / my feet don't think [that] they should
      wait, that's your walk / you're here, you talk`,
    end: `and the door swings, and it's you / and you're wet, and I'm standing, too
      and I walk home in the rain / and I'll come back here again`, tag: `not yet; I'll wait; still here; so late; and then` },
  sleep: { who: 'you I', is: 'somebody small who should be asleep by now', m: [.2, -.8, .75, 0], at: { thing: `good night to {}; I've put away {}; we'll find {} tomorrow`, place: `the moon is up {}; there's nobody {} [now]`, when: `{}, and the lights are <low|out>`, who: `good night to {}; {} can wait` },
    plain: `close your eyes, I'm <here|near>; sleep now, [sleep now,] little <one|bear>; I'll be here when you <wake|call>`,
    after: `and the day is folded up / and there's water in your cup
      and the bear is by your side / and the door is open wide
      and the dark is only blue / and it's looking after you
      and the stairs know how to creak / and the pipes know how to speak
      and I'll leave on the light / and I'm sitting here all night
      and the moon is thin / and it looks right in
      and your feet are warm / and you missed the storm
      and I hold your toes / and I kiss your nose
      and the house is breathing slow / and the stairs are lying low`,
    open: `you've brushed your teeth, you've had your drink / you've asked me how the fishes think
      one more story, then no more / that's what you said before
      you've got your hand around my thumb / you ask me when the snow will come
      the light goes low / the cars go slow
      lie down, my dear / I'm sitting here
      the day has lost its light / the socks have said good night`,
    more: `the shoes are sleeping in the hall / the coats are holding up the wall
      the cows lie down, the buses, too / the street is yawning just like you
      the monster's gone, I told him to / he's more afraid of me than you
      your hand gets heavy, your breath gets slow / I count to ten before I go
      the cat's asleep / the snow is deep
      the spoon, the cup / all folded up
      one sheep, two sheep / they're all asleep
      the day was long / here comes your song
      no more, no more / I'll leave the door
      the wind can blow / you'll never know
      your sock's on the chair / I'm leaving it there
      the moon's had its tea / it's looking at me
      the boats are tied up / the milk's in the cup
      the fox has a bed / with stars overhead
      your elbow and your knee / are just as tired as me
      the moon is half a pear / I've left the other half there
      the trains have put on socks / they tiptoe past the clocks
      I've looked beneath the bed / there's only a sock, I said
      you're heavy as a cat / I like you just like that
      the spiders have gone in / the blanket's at your chin
      the day has put its shoes beside the door / and nobody is using it any more
      the moon has come to see if you're in bed / and leaves a little light around your head
      tomorrow's waiting for you at the gate / and tells me that it's quite all right to wait
      there's nothing underneath but one old shoe / and it's been sleeping longer now than you
      I'll read you just the ending one more time / the one where all the animals can climb`,
    later: `some day you'll be taller than this door / you won't want stories any more
      you're nearly there, your eyes are thin / the dream is waiting to begin
      I say your name and you don't reply / I creep out, and I hear you sigh
      you're fast asleep / your breath is deep
      one day you'll go / I know, I know
      I turn down the light / I turn down the night
      you've kicked the blanket down / you're walking through some town`,
    turn: `what do I know? I know one song / I'll sing it low the whole night long
      and if you wake and can't see me / I'm just next door, I'm making tea
      I'm here, I'm near / there's nothing to fear`,
    end: `and you're gone, you're far from here / and I'll wait until you're near
      and you didn't hear the end / and I'll keep it for you, my friend`, tag: `good night; sleep now; hush now; my dear; lie still` },
  far: { is: 'two people who live hours apart', m: [0, 0, .25, 0], at: { thing: `I <sent|showed> you {}; I wish I could show you {}; do you still have {}`, place: `I'm writing to you {}; I dreamed you were {}`, when: `{}, it's morning where you are; {}, and you're <asleep|awake>`, who: `with love from me and {}; {} said hello` },
    plain: `what's it like <there|today>; tell me what you <see|ate>; it's only <water|weather> in between`,
    after: `and it's warm, I've got your hat / and I miss stupid things like that
      and your face froze on the screen / and I know just what you mean
      and the line goes dead again / and I'll try you at ten
      and it's hours until you wake / and I ate your piece of cake
      and it's cold in bed / and it's all been said
      and I know your day / and you're far away
      and I kiss the screen / and it's never clean
      and I counted on my hand / and it's eight weeks till you land`,
    open: `you're having breakfast, I've had lunch / you hold your toast up, I hear it crunch
      I put a map above the sink / you're closer than I think
      I've got two clocks now, one is you / it's dark there, it's half past two
      you're there, I'm here / that's half a year
      you say good night / it's still so light
      your picture's on the shelf / I'm talking to myself`,
    more: `you hold the phone up to the rain / I say: I hear it, do it again
      you say there's sand in all your shoes / you say it like it was the news
      my jumper's there, your book is here / we swap them back once every year
      you've got new friends, a new laugh, too / I try not to ask you who is who
      I walked to the coast, I looked your way / it's only sea, and the sea was grey
      I send you tea / you send the sea
      you wave, you freeze / I say: yes, please
      one sun, two skies / two tired eyes
      your voice is late / it comes at eight
      I learn the names / of all your trains
      I sleep at noon / I'm coming soon
      I showed you my street / you showed me your feet
      you eat while I yawn / it's your night, my dawn
      I learned how to say / good night in your day
      I saw a bird fly / I thought: it might drop by
      I say goodbye three times / I say it till it rhymes
      you've grown a winter beard / it's not as bad as I feared
      we watch the same old show / you laugh a second too slow
      my evening is your day / we meet at the edge halfway
      I've filled your side of the bed / with all the books I've read
      you show me what you cooked / I say how good it looked
      I set my watch to tell me when you wake / and eat my dinner with your breakfast cake
      the letter that you sent me came today / and smells of somewhere warm and far away
      I know the weather there before it's ours / I've learned it from your window and your flowers
      you walk me through the market on the phone / and buy me things I'd never buy alone
      there's always half a second in the line / where everything you say is nearly mine`,
    later: `I've bought the ticket, packed the case / I've practised looking at your face
      I've put the second clock away / it's only one time now: today
      you stood there at the gate, so small / I'd forgotten you're not that tall
      ten days, then nine / then you'll be mine
      I'm at your door / I've been here before
      you've cut off your hair / and I wasn't there
      I've got a window seat / I've got new shoes on my feet`,
    turn: `it isn't the miles, it's the stupid stuff / there's nobody here to say: enough
      do you look up? I look up, too / the moon has got a view of you
      how far is far? / as far as you are`,
    end: `and you're coming through the gate / and I'm crying, and you're late
      and there's only one clock now / and you're here, I don't know how`, tag: `so far; come soon; are you there; good night; I know` },
  they: { who: 'they they', is: 'somebody who starts work when others go home', m: [-.05, -.1, -.1, .15], at: { thing: `they <carry|keep> {}; they carry {} home; they never forget {}`, place: `they're always {}; I see them {}`, when: `{}, and they're <still|not> there; {}, [and] they get up`, who: `nobody sees {}; I wave at {}` },
    plain: `nobody asks <them|why>; they do it well, and nobody <knows|sees>`,
    after: `and they never say a word / and I'm sure [that] they have heard
      and they [always] leave by the back / and their coat is [always] black
      and they hum a little song / and they get the ending wrong
      and they nod, and so do I / and I've never asked them why
      and tomorrow they'll be here / and the same again next year
      and they walk home slow / and they never show
      and they like their tea / and they wave at me
      and they wear no ring / and I've heard them sing
      and they count us on the stairs / and they fold up all the chairs`,
    open: `they come to work as we go home / they hang their coat up, they work alone
      I see them mornings at the gate / they've never once been late
      they've got a chair that no one takes / a tin box full of little cakes
      they wear a cap / they carry a map
      it's half past five / they're first to arrive
      they come in from the rain / they hang their hat up again`,
    more: `they know the pipes, they know the doors / they know each board in all the floors
      they talk to the birds when they're alone / they talk like someone on the phone
      they've got a picture up their sleeve / they look at it before they leave
      I heard they used to sing on stage / I heard they lied about their age
      they eat the same thing, they eat it slow / they keep the crust, it's for the crow
      they sweep, they stand / a key in their hand
      they nod, they pass / they clean the glass
      they've got bad knees / they've got the keys
      they fix the light / they work all night
      they know my face / they know this place
      they lock, they go / they walk in snow
      they fold up the day / and put it away
      they know where it leaks / they've known it for weeks
      they once had a wife / or a whole other life
      they wait for the last / and let them go past
      they know what people throw / they never tell us, though
      they once found half a ring / they keep it on a string
      they've seen you cry, I think / they bring you something to drink
      they say good night to the plants / they've got paint on their pants
      they had a house by the sea / that's all they've told to me
      they whistle through their teeth / with the whole street underneath
      they've worked there since before the lift was new / and nobody has asked them what they do
      they keep a little garden on the roof / the only green for miles, and that's the truth
      they fold the chairs and put away the light / and say good night to every door at night
      they know which window never wants to close / and where the cat that no one's feeding goes
      I saw them once in colours in the town / and hardly knew them with their hair let down`,
    later: `one day the chair was empty, and then / the next day they were there again
      I asked their name, they said it twice / I thought: how quick that was, how nice
      I brought them flowers, they looked surprised / they found some water, they dried their eyes
      they weren't there / a coat on a chair
      they told me a joke / that's all they spoke
      they left me a key / with a note: for tea
      they didn't come today / nobody knew what to say`,
    turn: `one day that's me, with that same key / I hope that someone looks at me
      who wipes the rain off every seat? / who keeps the lights on in the street?
      I said: good night / they said: sleep tight`,
    end: `and today they said my name / and it won't be quite the same
      and today the chair is bare / and we all pretend they're there`, tag: `every day; every night; who knows; and so on; good night` },
  hold: { who: 'we you', is: 'neighbours, after the river came up', m: [.15, .75, -.05, .1], at: { thing: `we <carry|need> {}; we carry {} up the hill; we still have {}; we built it out of {}`, place: `we'll light a fire {}; we'll be all right {}`, when: `{}, and we're <still|all> here; {}, [and] we won't go`, who: `go and wake {}; {} brought the bread` },
    plain: `hold on, it's only <rain|wind>; we go <up|on> together; we're louder than the <sea|rain>`,
    after: `and the water's at the door / and we've all been here before
      and we've got blankets, we've got boats / and we sing with open throats
      and the road is full of sand / and we dig it out by hand
      and there's nobody left outside / and there's no more need to hide
      and the lights went out at ten / and we'll switch them on again
      and we're wet right through / and I've still got you
      and the night was long / and we're twenty strong
      and the wind can blow / and we won't let go
      and the tea tastes like the sea / and you're holding on to me`,
    open: `they said it on the news tonight / they said: stay in, put out the light
      the river came up in the street / we took our shoes off, we lifted our feet
      the wind took half the roof and sign / you brought your ladder, I brought mine
      the lights went out / we heard someone shout
      it came at night / it blew out the light
      the water's on the stairs / we're passing up the chairs`,
    more: `the man from the shop gives bread for free / we're twenty round a pot of tea
      somebody starts to sing too high / nobody knows the words, we try
      my back is sore, my hands are red / you throw an apple at my head
      we pass the buckets down the line / from your cold hands into mine
      the kids think it's a holiday / we let them think so, we let them play
      one lamp, ten chairs / we sleep on stairs
      your coat, my shoes / we've nothing to lose
      dig here, dig deep / there's no time to sleep
      pull hard, pull slow / now here we go
      you shout, I shout / we'll all get out
      the old, the small / there's room for all
      you don't know my name / you came all the same
      we've got the big pot / we've got quite a lot
      there's mud on the bed / there's a roof overhead
      a baby was born / in the middle of the storm
      she's eighty and she's strong / she's telling us what's wrong
      the school is full of beds / we're counting all the heads
      he plays the only tune / he's played it all afternoon
      we've never talked before / you live behind that door
      the radio's gone dead / we tell it ourselves instead
      your girl's asleep downstairs / she's on a bed of chairs
      we've never even said good day before / and now we're sleeping on the same old floor
      the woman from the corner brought her bread / and gave us half of everything she had
      somebody's got the radio to go / and plays us all the songs we used to know
      we lifted all the sand that we could find / and no one left the old ones far behind
      the bridge is gone, the road has gone away / but everybody's here and here we stay`,
    later: `the rain is thin now, the sky has a tear / there's blue behind it over there
      we dried the chairs out in the sun / we painted numbers on every one
      the roof is back, it's not quite straight / we wrote our names there, we wrote the date
      the sun came through / on me and you
      it's dry, it's day / we swept it away
      we sat on the wall / we counted us all
      we've hung our coats to dry / across a bit of the sky`,
    turn: `and if it comes back, so will we / we know the way now, we've got a key
      you've lived next door to me for years / I learned your name right here
      say it out loud / we're more than a crowd`,
    end: `and the sun is on the floor / and we don't lock any door
      and the water's gone away / and we stay here anyway`, tag: `hold on; all of us; here we are; not yet; come on` },
  secret: { is: 'loving a friend and talking about the weather', m: [-.05, .1, .55, .1], at: { thing: `you <gave|showed> me {}; I keep {} in my drawer; you only asked for {}`, place: `I sit next to you {}; I [always] see you {}`, when: `{}, and I haven't said; {}, [and] you still don't <know|see>`, who: `you're in love with {}; you talk about {}; {} can see it` },
    plain: `I [nearly] told you <today|again>; you don't know, you don't <know|see>; ask me what I'm <thinking|doing>`,
    after: `and I talk about the weather / and I hold myself together
      and you punch me on the arm / and you don't mean any harm
      and you say I'm your best friend / and I laugh and I pretend
      and I look down at my shoes / and I talk about the news
      and my face does something strange / and I ask if you've got change
      and it's fine, it's fine / and I drink your wine
      and you call me dear / and you're sitting near
      and you touch my hair / and I say: I don't care
      and I told it to your cat / and she left, and that was that`,
    open: `you fell asleep against my shoulder / I missed three stops, I got much older
      you ask me what I think of him / I say he's kind, I say he's slim
      you ring me up when it's gone wrong / I'm there in ten, I stay too long
      we share a chair / you're everywhere
      we're just two friends / that's where it ends
      you're sitting on my bed / you talk about someone instead`,
    more: `I learned to like the things you like / I [even] bought a bike
      you said the word we, you meant the rest / I kept it here inside my chest
      I wrote it on the misty glass / I wiped it off and let you pass
      you cut my hair out in the yard / I've never sat so still, so hard
      my sister knows, she rolls her eyes / she says I'm bad at lies
      you talk, I nod / I feel rather odd
      you lost your pen / I've got it, then
      you sing, I play / you look away
      you've got a date / I say: don't be late
      I type, I stop / I let it drop
      I know your walk / I know your talk
      you ask how I've been / I say: in between
      you tell me your dream / I'm not in it, it seems
      I walk you back home / and then walk alone
      I know all your songs / I know where a hand belongs
      you've left your scarf with me / I've hung it where I can see
      you drive, I read the signs / I read between the lines
      your hand is on the chair / an inch from being there
      you ask me for advice / I say that he sounds nice
      I've bought the bread you like / in case you're passing by
      I laughed at all you said / I went home and went to bed
      you tell me everything about your day / and I keep all the things I want to say
      I know the way you look when you're in love / it's never me that you've been thinking of
      you fell asleep while I was reading you / the part about the two who never knew
      I've bought the tickets for the thing you like / and said that someone gave them me last night
      you always say how easy it must be / to talk to somebody as calm as me`,
    later: `we danced, you stood upon my toes / I said I'm fine, that's how it goes
      you're moving in with what's his name / I help you carry things all the same
      you looked at me too long last night / you asked me if I'm feeling all right
      they've gone, you cried / I sat outside
      you held my hand / you don't understand
      you gave me your scarf / I like how you laugh
      you're wearing someone's ring / I say: what a pretty thing`,
    turn: `and if I say it, what's left to say? / I'd lose you twice in the same day
      perhaps you know, you're being kind / perhaps we've both made up our mind
      now, say it now / I don't know how`,
    end: `and I said it, and you knew / and you said you knew it, too
      and I said it to the door / and I won't say any more`, tag: `never mind; just friends; say it; you know; again` },
  city: { is: 'the first weeks in a new town', m: [.1, .4, -.3, .1], at: { thing: `I <only|never> brought {}; I'm still looking for {}; nobody [here] needs {}`, place: `I got lost {} [again]; there's nobody I know {}; I ate my lunch {}`, when: `{}, and <nobody|somebody> knows me; {}, [and] I walk for miles`, who: `I said good morning to {}; {} almost smiled` },
    plain: `nobody knows my <name|face> here; I could be <anyone|somebody>; this town never says <hello|good night>`,
    after: `and I like it, and I'm afraid / and they charge you for the shade
      and the bed's still in a box / and I'm living out of socks
      and the keys feel strange and new / and I'm talking to my shoe
      and it hums the whole night through / and I hum a little, too
      and it's loud, it's bright / and I'm up all night
      and I know one man / and he drives a van
      and the bread is good / and I eat like I should
      and my shirts are on the door / and my books are on the floor`,
    open: `two bags, one plant, one bad guitar / I've never come this far
      he showed me how to turn the lock / he said that nobody will knock
      I've got a view here of a wall / if I lean out, I see a tree, that's all
      I got here late / I've got one plate
      new key, new floor / new name on the door
      the map is upside down / I think I like this town`,
    more: `the man who sells me fruit says: dear / he's the only one who knows I'm here
      I walk like I know where to go / I'm going round the block, you know
      I look into windows, lit and warm / somebody's dinner, somebody's storm
      my mother asks if I've got friends / I say: a few, and there it ends
      I know the streets now, I know the rain / it's different here, and it's just the same
      I smile, they don't / I ask, they won't
      the bus is red / I eat in bed
      I walk, I look / I bought a book
      so many doors / so many floors
      the rent is high / and so is the sky
      there's someone upstairs / who moves all the chairs
      I said to the wall: / I'm not lost at all
      I learn how they queue / I'm doing it, too
      I've eaten alone / I've talked to the phone
      the woman down the hall / has said good day, that's all
      I've found a place for bread / it's blue, the door is red
      the pigeons know my shoes / I tell them all the news
      I ride the bus to the end / and then I ride it back again
      the rain here falls in rows / it knows just where it goes
      I've hung a picture straight / I've got a knife and a plate
      I don't know anybody in this street / except the man who sells me bread and meat
      there's always someone singing through the wall / and that's the only voice I know at all
      I took the wrong bus out to see the sea / and no one on it looked as lost as me
      I've learned to cross the road the way they do / and nobody can tell that I am new
      my window looks out over all the lights / and I've been giving names to them at nights`,
    later: `today a woman asked me the way / I knew it, and I smiled all day
      the fruit man gave me one for free / he says: the usual? to me
      the bed is built, it creaks, it's mine / I've got a cup and a washing line
      I know one tree / it looks at me
      he said: good day / you were here yesterday
      I walked home by night / and all of it's right
      somebody knew my face / they kept me my old place`,
    turn: `I was someone there, I'm nobody here / it's light as a feather and cold as a beer
      someone up there turns off the light / we've never met, we say good night
      I'm here to stay / at least today`,
    end: `and they know me in the shop / and the driver knows my stop
      and I've got a friend, that's one / and we're sitting in the sun`, tag: `big town; hello; so many; not yet; all day` },
  work: { who: 'they I', is: 'the last day in an office', m: [.35, .5, -.2, 0], at: { thing: `they gave me {} [as thanks]; you can <keep|have> {}; I'm done with {}`, place: `I spent ten years {}; you won't find me {}`, when: `{}, and I'm <still|back> in bed; {}, [and] I'm not coming in`, who: `{} can do it; go and ask {}` },
    plain: `I'm not coming in <today|Monday>; somebody else can get the <phone|door>`,
    after: `and the meeting's about meetings / and the card says: season's greetings
      and my badge has the wrong face / and my plant can have my place
      and I nodded all these years / and it's coming out my ears
      and the boss will say: oh dear / and I won't be here to hear
      and they've stopped the coffee, too / and there's nothing left to do
      and I've lost my pen / and it's Monday again
      and the lift is slow / and I want to go
      and the tea is cold / and I'm getting old
      and I drew the boss a cow / and he's got it framed by now`,
    open: `the lift says doors, the doors don't close / I've worn this tie since heaven knows
      I've got nine hundred things to read / there's not a single one I need
      my window hasn't opened since June / somebody hums the same old tune
      it's ten to nine / I'm next in line
      they want it now / they don't know how
      my name is on a door / I've seen that name before`,
    more: `they say that we're a family / my family doesn't time my tea
      I've learned to nod, I've learned to type / I've learned to kick the pipe
      I draw small boats on all the forms / one day they'll sail them into storms
      I know the carpet, I know it well / I know the lunch by the smell
      my plant has died / I think it tried
      my tie's too tight / my chair's not right
      they talk, I nod / I find it odd
      I type, I yawn / I've been here since dawn
      I hum, they stare / I do not care
      they timed how I blink / they've counted the ink
      the man with the chart / has a small paper heart
      we sang for his cake / and then took a break
      I've got a red pen / I've lost it again
      there's one chair with a wheel / that hums the way I feel
      the plants are made of cloth / we water them, and the moth
      we stand around the cake / we give our hands a shake
      I've written twenty mails / to say that something fails
      they gave us each a ball / to throw against the wall
      the clock is always slow / they told us not to know
      they gave me someone else's desk to use / with someone else's photo and their shoes
      I've sat in every meeting since the spring / and never understood a single thing
      the man upstairs has sent us all a note / to say we're in the very same big boat
      I've watered all the plants and fed the fish / and left my name and number on a dish
      the window at the end won't let in air / and someone's drawn a little sun up there`,
    later: `I stood on the desk, I said what I think / nobody looked, so I did the sink
      I walked out at noon, the sun was high / I ate a pear, I watched the sky
      it's Tuesday now, I'm feeding the ducks / I've never had such stupid luck
      I put my hat on / I left the light on
      I'm out, it's four / I closed the door
      I gave back the tie / the lift said goodbye
      they gave me a card and a pen / they spelled me wrong again`,
    turn: `what will I do? I'll learn to bake / I'll learn to sit down by a lake
      and if you need me, I'm in the park / I'm home when I want, I'm home after dark
      I'll miss the bread / that's what I said`,
    end: `and I'm sitting by the lake / and I'm eating my own cake
      and they called, I let it ring / and I'm learning how to sing`, tag: `no more; not me; good day; not now; that's all` },
  dog: { who: 'you you', is: 'a dog, who is also the one it is sung to', m: [.65, .25, .45, 0], at: { thing: `you went and <ate|hid> {}; you <ate|brought> {}; you're guarding {}`, place: `you fell asleep {}; you run to me {}`, when: `{}, and you want <out|in>; {}, [and] you're already up`, who: `you don't like {}; you always chase {}` },
    plain: `you never ask me where I've <been|gone>; you're always glad [that] I came <home|in>`,
    after: `and your nose is cold and wet / and you're not done with me yet
      and you sleep across my feet / and you know the whole [long] street
      and you've got mud on your face / and you're pleased with any place
      and you sing when sirens go / and you like to eat the snow
      and you look at me like that / and you're frightened of the cat
      and you shake it dry / and you don't know why
      and you found a bone / and you're not alone
      and you smell of pond / and I'm really fond
      and you're wearing half the lake / and you give the lot a shake`,
    open: `you hear my key, you're at the door / you've never been so glad before
      you take up most of the bed at night / you run in your dreams, you kick left and right
      you don't care how I look / you ate my hat, you ate my book
      you're black and white / you snore at night
      you jump, you run / you want the sun
      you came here in a box / you ate a pair of socks`,
    more: `you like the rain, you like the bin / you like to go out, then come back in
      I told you my week, you tilted your head / you understood, or you wanted bread
      you found a stick, it was a tree / you brought the whole thing home to me
      you guard the house from leaves and post / you hate the parcels most
      one ear goes up / you drink from my cup
      you dig, you roll / you dug a hole
      you hate the bath / you run down the path
      you bark at rain / you bark again
      a sock, a leaf / you're such a thief
      I say: sit down / you look around
      you stare at the door / till I'm home, and some more
      you've eaten the mail / you're proud of your tail
      I throw you the ball / you look at the wall
      you know it's a bath / you lie on the path
      you know the word for cheese / you don't know the word for please
      you're scared of garden gnomes / you've buried all the bones
      you've made friends with the chair / you've left it half your hair
      you sit when I say: stay / you stay when I say: play
      you smell of something dead / you'd like to share my bed
      you saw a bigger dog / you said hello to a log
      you've never cared what anybody wears / and fall asleep on everybody's chairs
      you bring me half a branch as if to say / that this is what we're doing for today
      you know the sound my key makes in the door / from all the other keys on every floor
      I only said the word for going out / and now there's nothing else we talk about
      you're not allowed to lie here and know why / and here you are, and here, I think, am I`,
    later: `your chin's gone white, you take the stairs slow / I carry you up, and we both know
      you still run in your sleep, your feet still go / you're always catching it, I hope so
      you got through the fence, you went for miles / you came back home, all mud and smiles
      you're slow, you're grey / we go anyway
      you sleep all day / you dream of May
      you can't catch the ball / you don't care at all
      you've got a grey moustache / you still won't go in the bath`,
    turn: `if people loved the way you do / they'd knock over lamps and eat a shoe
      I know you don't know what I say / I tell you all of it, anyway
      what do you see? / you look at me`,
    end: `and you're old, and so am I / and we watch the birds go by
      and I've carried you to bed / and I've kissed you on the head`, tag: `come here; let's go; there you are; sit down; good night` },
  ghost: { is: 'a house, and is sung by the ghost in it', m: [-.3, -.25, .3, .7], at: { thing: `I <move|hide> {} at night; I'm only here for {}; I hid {}`, place: `you feel me {}; I still walk {}; I was born {}`, when: `{}, and you feel the cold; {}, [and] <I'm|you're> still here`, who: `{} can hear me; {} won't come in` },
    plain: `it's only <me|wind>; don't be <afraid|long>; I was here <before|first>`,
    after: `and you put it on the cat / and I'm nothing like the cat
      and I read with you at night / and you [always] turn out the light
      and I only want a chat / and you run, and that is that
      and I meant it as a joke / and the [good] mirror broke
      and your candle leans to me / and the table's set for three
      and I ring the bell / and I know you well
      and the light goes blue / and I'm next to you
      and you check the door / and I cross the floor
      and you turn the music loud / and I'm dancing in my shroud`,
    open: `you bought the house, you painted it white / you didn't ask who's here at night
      I know every board, I know every nail / I'm told I look a little pale
      I've been in this hall two hundred years / I'm good with doors, I'm bad with stairs
      I'm in the wall / I'm in the hall
      you're new, I'm not / I like this spot
      I heard you on the stair / you've brought a terrible chair`,
    more: `I tried to say hello today / the lamp went out, you backed away
      I like it when you sing [down] below / I used to dance here long ago
      you cry in the kitchen, I sit on the chair / I put my hand upon your hair
      I straighten pictures, I close the gate / I hide the bill when it's late
      the child can see me, she calls me Grey / she asks me if I'd like to play
      I knock, you freeze / I only sneeze
      I blow, it's out / you look about
      I had a wife / I had a life
      you sleep, I stand / I hold your hand
      don't scream, don't run / I'm having fun
      I've got cold hands / nobody understands
      I moved in the spring / of some other king
      I never pay rent / I know where it went
      you sleep on my floor / it was mine before
      I learned to be loud / from wind and from cloud
      I've read your books, all four / I'd like it if you had more
      I taught the door to creak / I practised it for a week
      I've seen eleven kings / I've seen the strangest things
      your kettle frightens me / it screams, and then there's tea
      I'd like to hold a cup / I can't, so I gave up
      I've counted every brick / I know which walls are thick
      I only ever wanted you to know / that I've been in the curtains since the snow
      you've put your bed where I have always stood / and I would move it for you if I could
      I knew the man who planted that old tree / and he was just as scared of it as me
      I sing at night and you think it's the rain / and get up out of bed to look again
      the people here before you never stayed / I only asked them if the piano played`,
    later: `you set a chair out now for me / you said good evening quietly
      you're packing boxes, you're selling up / you wrap each plate, you wrap each cup
      you're old now, you're slow now, you're nearly here / I've kept a place for you all year
      you found my stone / I'm less alone
      you've moved my chair / I'm still right there
      you talk to me now / you don't quite know how
      you've left a biscuit out / I know what that's about`,
    turn: `I don't remember how I died / I think it rained, I was just outside
      what do I want? I want what you've got / a cup of something, something hot
      one step, one breath / so much for death`,
    end: `and you've set a place for me / and I drink a little tea
      and you're with me in the wall / and we dance along the hall`, tag: `it's me; who's there; don't go; good night; still here` },
  still: { is: 'a winter morning with nobody in it', m: [.05, -.85, -.35, .1], at: { thing: `I <sit|stay> with {}; there's only {}`, place: `the light comes in {}; there's nothing {}`, when: `{}, and nothing <moves|stays>; {}, and then the light`, who: `{} went home; I wave to {}` },
    plain: `it can <rain|snow>; I listen to the <rain|snow>; there's no need to <speak|go>`,
    after: `and the water holds the sky / and I let the day go by
      and the grass bends down to hear / and the hills are very near
      and I hear the apples fall / and I don't want more at all
      and a bird begins to sing / and it doesn't mean a thing
      and the smoke goes up / and I hold my cup
      and the wind has dropped / and the rain has stopped
      and the light goes thin / and the dark comes in
      and the day is long / and a bird's one song
      and the frost is on my sleeve / and I don't yet want to leave`,
    open: `the frost has drawn on every pane / I breathe on it and start again
      I sit down where the path gives out / there's nothing here to think about
      the lake's so flat I see it twice / one star is frozen in the ice
      no wind, no sound / snow on the ground
      the road is white / there's hardly light
      the morning has no sound / the clouds are on the ground`,
    more: `a leaf comes down, it takes its time / it's no one's leaf, it might be mine
      the snow has covered up the road / the trees all bend beneath their load
      the geese go over, loud and low / they know a thing [that] I don't know
      my breath goes out, it turns to white / it goes a little way in the light
      a crow, a stone / I'm here alone
      one cloud, one hill / and both are still
      the grass is wet / the sun has set
      the stream goes by / it takes the sky
      a branch lets go / it drops its snow
      I breathe, I stand / snow in my hand
      the snow doesn't mind / what it leaves behind
      I don't need to know / which way the clouds go
      a boat on its side / is waiting for the tide
      the fox has gone through / its feet left a few
      a bird has left its feet / in the snow along the street
      the ice is thin as glass / I wait for the light to pass
      the trees are standing by / they're holding up the sky
      my tea is going cold / the hills are very old
      the sun is low and small / it isn't warm at all
      somebody lit a fire / the smoke goes higher and higher
      the river's going nowhere in the white / and takes the whole of evening to be night
      there's one set of small footprints in the snow / and I won't ask them where they had to go
      the wind has put the leaves against the gate / and no one comes to sweep them up so late
      I watched a cloud the way you'd watch a door / and then it wasn't up there any more
      the farm across the water lights a lamp / and all the fields around are blue and damp`,
    later: `the moon comes up, it's big and slow / it puts my shadow on the snow
      the ice has gone, the lake can speak / it says the same thing every week
      by evening all the hills are blue / I haven't said a word since two
      the fog comes near / the hills disappear
      now it is late / I close the gate
      I walk the same way / it's a different day
      the first green thing is out / it has a look about`,
    turn: `I came out here to think it through / I thought of soup, and that will do
      one day I'll be as still as this / a stone the rain comes down to kiss
      I was not here / the lake is clear`,
    end: `and the light is nearly gone / and the snow goes on and on
      and I've walked back to the start / and I know the way by heart`, tag: `so still; far away; and then; all day; no sound` },
  orbit: { who: 'I you', is: 'somebody who goes round the earth and waves', m: [0, .1, -.65, .25], at: { thing: `I took {} with me; I can't see {} from here; keep {} for <me|you>`, place: `is there a light {}; I can almost see you {}`, when: `{}, and I'm <passing over|nearly home>; {}, [and] I'm still up here`, who: `tell {} I'm fine; say hello to {}` },
    plain: `I can see your house from <here|space>; come in, can you <hear|see> me; one more round, and then I'm <home|gone>`,
    after: `and the sun comes up at ten / and at noon it's up again
      and the earth is mostly blue / and I hold my thumb over you
      and my pen floats off the page / and I must be half your age
      and there's nobody here to sing / and I sing [it] anyway, I sing everything
      and it's dark, it's day / and I float away
      and the stars don't blink / and it helps me think
      and there's no more up / and there's tea in my cup
      and the clouds are small and curled / and it's nothing like the world`,
    open: `you stood in the field, you held your hat / I went up, and that was that
      they taught me each switch, they taught me to sleep / they never said it was so deep
      I've gone round a hundred times today / I wave each time I pass your way
      I count: three, two / I think of you
      they shut the door / I feel it through the floor
      there's ice around the door / I can't hear you any more`,
    more: `there's storm on the left, there's night on the right / I pass your kitchen six times a night
      I water the bean here in its cup / it doesn't know which way is up
      I talk to the ground, they say: copy that / I want to ask about the cat
      I've got your picture by the dial / it's turned a bit, I see you smile
      I eat, I read / it's all I need
      the left light blinks / the right one thinks
      no rain, no street / I miss my feet
      I turn, you turn / there's so much to learn
      one sleeve, one glove / the whole world above
      my hands are light / I let go of the night
      the sea's very small / there's no sound at all
      I wrote on my glove / the names that I love
      they sent up a cake / it floats while I wake
      I know it by heart / the stop and the start
      my coffee is a ball / it's floating down the hall
      I've seen the sun go down / on every single town
      I can't tell day from night / I just turn on the light
      I sleep against the wall / there isn't a floor at all
      I've put up a little sign / that says: the earth is mine
      I know you're fast asleep / I'm passing, I won't beep
      I've got a window smaller than my hand / and all of you are in it, sea and land
      they read me all the football every night / and ask me if the numbers are all right
      I think I saw the lamp above your door / I think I've thought I saw it once before
      my dinner floats away when I look round / and hits the wall without a single sound
      you'd never guess how quiet it can be / with all the world asleep in front of me`,
    later: `the voice on the line is someone new / he says he knows my name from you
      the bean has a flower, it's small and white / I'm telling everyone tonight
      they say that I'll come down by spring / I'll learn to walk and everything
      the line is bad / they ask if I'm sad
      they say: one more year / they say: stay up here
      they've found me a way / it's in the month of May
      my shoes are still at the door / I've forgotten what shoes are for`,
    turn: `from here there's no line, no town, no door / I can't see what we were angry for
      if I let go, I wouldn't fall / that's no comfort, none at all
      is it still blue? / it's so small, too`,
    end: `and I'm falling like a stone / and I'm coming, coming home
      and you're all out in the street / and I've got you at my feet`, tag: `come in; so far; hello; are you there; good night` },
  chase: { is: 'running through a town at night from something that runs as well', m: [-.45, .75, -.2, .45], at: { thing: `I carried {} home; somebody took {}; I <dropped|carried> {}`, place: `I heard steps {}; I lost them {}`, when: `{}, and <I'm|it's> running; {}, [and] the streets are black`, who: `{} saw me run; {} won't open up` },
    plain: `keep <walking|moving>, don't look back; I'm faster than the <dark|rain>; somebody's right <behind|beside> me`,
    after: `and my heart is in my teeth / and the river's underneath
      and the lamps go out in rows / and there's somebody who knows
      and the wind has got my name / and the corners look the same
      and my shadow's out ahead / and I should have stayed in bed
      and I don't know what I've done / and my legs just want to run
      and the rain is black / and I can't go back
      and my breath is white / and it's all one night
      and the dogs all know / and there's nowhere to go
      and I haven't got a light / and I'm sure I locked it tight`,
    open: `the last bar shuts, the last bus leaves / I put my hands inside my sleeves
      I heard my name, I turned around / there was nothing but wet ground
      the bridge was up, the road was shut / I climbed the fence, I got a cut
      I'm out, it's late / I jump the gate
      the phone went dead / get out, they said
      I should have gone by bus / there's only the two of us`,
    more: `a dog goes off, a light goes on / I hold my breath until it's gone
      I owe you money, I owe you more / I owe the man behind the door
      my phone says home, my feet say no / they know a place where we could go
      I count the windows, red and white / who else is out on such a night
      each step I take, there's one more step / I made a promise I haven't kept
      left, right, then down / the whole wet town
      one lamp goes out / I hear someone shout
      a door, a wall / I trip, I fall
      wet stone, cold hand / I still can stand
      too fast, too near / it knows I'm here
      one street, ten streets / my own heart beats
      I don't know its name / it knows mine all the same
      the river is high / it runs, so do I
      I gave it my coat / it's still at my throat
      the shops have no light / they've closed up the night
      there's someone else's feet / between my own and the street
      I've got a stone in my shoe / I can't stop, and neither can you
      I threw away the key / it's bringing it back to me
      the bridge is made of wood / I'd cross it if I could
      the town is turning round / it leads me where I'm found
      the streetlights hum and blink / I haven't got time to think
      it stops when I stop and it knows my name / and every road I take comes out the same
      I ran until the houses were all gone / and there was just one window that was on
      I've got the feeling somebody has been / behind me since the last time I was seen
      the man who's driving past me slows right down / and has my face, and drives off into town
      my shadow's running faster now than me / and has the look of somebody who's free`,
    later: `I know this corner, I know this sign / I've passed it once or twice tonight
      I stopped, it stopped, I said: who are you? / it said: I'm cold, I'm running, too
      the sky gets thin behind the crane / I'm still out here, I'm wet with rain
      the steps have stopped / the keys have dropped
      it's light, it's day / it went away
      I'm back at my door / I've been here before
      I'm home, I've locked the door / there's water on the floor`,
    turn: `what if I stand here, what if I wait / what if it only says: you're late
      I was afraid of you for years / you only wanted me to hear
      turn round, turn round / there's not a sound`,
    end: `and it's sitting on my stair / and it's got me by the hair
      and I'm home, and so is it / and I ask it in to sit`, tag: `hurry; right behind; don't stop; all night; keep on` },
};
/** Two lines about the place that a singer's titles come from, for a first verse now and then: any story can pass through there. */
export const SCENES = {
  ferry: `the deck smells of salt and rain / we count the lights on the shore again
    the ship turns round, the cups all slide / we stand and watch the other side
    I buy a coffee, I hold it tight / the harbour's only a string of light`,
  pool: `I hold my breath, I count to ten / I come up and go down again
    I swim my length, I touch the wall / I turn around, and that is all
    my fingers look a hundred years / I've still got water in my ears`,
  railway: `the fields go by, they don't go far / I wave at someone in a car
    I put my cheek against the glass / I let the little stations pass
    a voice up there says: six minutes late / we all look up, we stand and wait`,
  exchange: `I hear you breathe, I hear a click / the rain on the line is loud and thick
    I plug in one voice, I pull out one / you say hello, and then you're gone`,
  hotel: `there's a bed and there's a chair / the last one left me one long hair
    the carpet knows me, the lift does, too / they gave me a room with half a view
    there's soap in paper, there's sheets like ice / I never sleep well, but it's very nice`,
  garden: `I put my hands into the ground / I listen for a growing sound
    the beans came up, the beans fell down / I'm the worst gardener in town
    the rain can have it, the birds can, too / I'm only sitting with the view`,
  weather: `I write the wind down, I write the rain / I write the same two words again
    they said it would clear, it didn't clear / they say that every year
    I read the glass, I give it a knock / the sky goes dark at three o'clock`,
  library: `I found your name inside a book / I put it back, I took one more look
    somebody wrote yes on every page / I'd like to know their age
    you whisper here, and so do I / the pages turn, they make a sigh`,
  rink: `I fall down once, I fall down twice / I leave my shape out on the ice
    we go around and then around / the blades all make the same sound
    you hold the rail, and I hold you / we can't skate, not one of us two`,
  cinema: `they kiss up there, they're ten feet tall / I watch your face, and that is all
    the reel runs out, we sit in the white / nobody wants to see the light
    the film has started, the dark is warm / up there it's only a storm`,
  observatory: `that star's been dead since we were ten / I look at it now and then
    I write down a number, I turn the wheel / I don't write down the way I feel
    it's cold up here, my tea's cold, too / I turn the lens to look for you`,
  theatre: `I know my line, it's only one word / I said it once, and nobody heard
    the snow is paper, the sword is wood / I cried on time, and they said: good
    the curtain falls, I hear the rain / they clap, I bow, I bow again`,
  post: `I know your street, I know your door / I've never seen your face before
    a letter came for nobody here / it's been on its way for a year
    I lick the stamp, I press it flat / I wrote you a page about the cat`,
  museum: `they keep the spoon, they keep the comb / of somebody who wanted to go home
    I stand in front of a broken pot / two thousand years, and it's all we've got
    the guard's asleep, the bird is stuffed / I think I've looked for long enough`,
  market: `I buy three pears, I get one more / you smell of rain, you smell of the shore
    he shouts his apples, he shouts his price / I'd buy them all, he says it so nice
    they're packing up, the stones are wet / I haven't found a present yet`,
  lift: `we both look up, we watch the nine / your coat is almost touching mine
    it stops between the third and four / we look at our shoes, we look at the door`,
  camp: `the tent lets in some rain, some sky / we sleep in our socks to keep them dry
    the stove won't light, the bread has sand / we eat it straight out of the hand
    I hear the sea, I hear you snore / I can't tell which is which any more`,
  airfield: `they call a name, it isn't mine / we move up one step in the line
    the runway shines, the wind is high / I watch the big ones learn to fly
    I bought a watch, I bought a pear / the time's all wrong, and I don't care`,
  studio: `the red light's on, I clear my throat / I read the weather, I read a note
    it's four o'clock, I talk to the wall / is there anybody there at all?
    I play you a record, I let it run / I talk as if there's only one`,
  school: `the chalk gets under every nail / I drew a boat, I drew a whale
    I know the capital of Peru / nobody taught me to talk to you
    the desk still has my name in it / I'm too big now, and still I sit`,
};
/** What can be said about a piece of a title in any story. */
export const ANY = { thing: `it was only {}; I [still] think of {}`, place: `{}, {}; I was {}`, when: `{}, {}; the sign says {}`, who: `{} told me so; I dreamed of {}`, name: `we called it {}; they call it {}; the sign says {}; {}, and I'm still here` };
/** All ways to say a line: [{ text, turned: the same with the other word, or null, w: a little less for every word that was left out }] */
export function readings(t) {
  let out = [['', '', 0]]; for (const m of t.matchAll(/\[([^\]]*)\]|\(([^)]*)\)|<([^|]*)\|([^>]*)>|([^[(<]+)/g)) { const [, may, one, a, b, plain] = m, add = plain !== undefined ? [[plain, plain, 0]] : may !== undefined ? may[0] === '+' ? [['', '', 0], [may.slice(1), may.slice(1), -.16]] : may[0] === '-' ? [[may.slice(1), may.slice(1), 0], ['', '', -.2]] : [[may, may, 0], ['', '', -.04]] : one !== undefined ? one.split('|').map(x => [x, x, 0]) : [[a, b, 0]]; out = out.flatMap(([x, y, w]) => add.map(([p, q, v]) => [x + p, y + q, w + v])); }
  const tidy = s => s.replace(/\s+/g, ' ').replace(/ ([,?:.])/g, '$1').trim(); return out.map(([x, y, w]) => ({ text: tidy(x), turned: tidy(y) === tidy(x) ? null : tidy(y), w }));
}
const split = s => s.split('\n').map(l => l.trim()).filter(Boolean).map(l => l.split(' / ')), told = new Map();
/** 'I found your sock' may be 'found your sock', and the second line of two may begin with and, if both can stand alone: that makes room on more tunes. */
const loose = l => l.replace(/^I (?=(\w+ed|found|made|kept|saw|wrote|took|bought|told|gave|put|heard|left|learned|thought|sat|went|swam) )/, '[-I] '), joined = ([a, b]) => [loose(a), /[?:]$|\bif |^the last time|spoon$/.test(a) ? b : loose(b).replace(/^(?=(\[-I|I|you|we|they|he|she|it|it's|there's)\b)/, '[+and] ')];
/** A story, ready to be told: pairs of lines for after, open, more, later and turn, lists for the rest. */
export function story(key) { if (!told.has(key)) { const S = STORIES[key], semi = s => s.split(';').map(x => x.trim()); told.set(key, { who: (S.who ?? 'I you').split(' '), at: Object.fromEntries(Object.entries({ ...S.at, name: '' }).map(([k, s]) => [k, [...(s ? semi(s).map(t => [t, .25]) : []), ...semi(ANY[k]).map(t => [t, 0])]])), plain: semi(S.plain), tag: semi(S.tag), ...Object.fromEntries(['after', 'open', 'more', 'later', 'turn', 'end'].map(k => [k, split(S[k]).map(p => k === 'after' || k === 'end' ? p.map(l => l.replace(/^and /, '[and] ')) : joined(p))])) }); } return told.get(key); }
export const scenes = world => split(SCENES[world] ?? '');
/** What an artist sings about, song by song. id: whose taste it is. Each of songs: { seed, of: the seed of a theme that others share, mood: { light, drive, near, unease } }. No story twice on an album, except for songs on one theme: they tell the same one, and `again` says that it has been told before. */
export function plots(id, album, songs) {
  const K = Object.keys(STORIES), t = dice(`stories|${id}`), love = Object.fromEntries(K.map(k => [k, Math.exp((t() - .5) * 2.4)])), used = new Set(), by = {};
  return songs.map(({ seed, of, mood: { light = 0, drive = 0, near = 0, unease = 0 } }) => { if (of && by[of]) return { story: by[of], again: true }; const r = dice(`${album}|story ${seed}`), W = K.filter(k => !used.has(k)).map(k => { const [a, b, c, d] = STORIES[k].m, far = 1.5 * (a - light) ** 2 + 1.2 * (b - drive) ** 2 + .5 * (c - near) ** 2 + 1.8 * (d - unease) ** 2; return [k, love[k] * Math.exp(-2.2 * far)]; }), key = r.weigh(W); used.add(key); if (of) by[of] = key; return { story: key }; });
}
