"""python3 -I experiments/reader/texts.py <out.json> [how many] [seed]   sentences to read aloud, made by a grammar of our own: statements, questions of both kinds, lists, contrast, quotes, short commands, asides, conditions, numbers, two and three sentences that hang together. {x} is a word out of list x; {x1} {x2} are different ones of the same list; what repeats is given, what is new carries the news."""
import sys, json, random, re
L = dict(
 who="Anna|Tom|Maria|Paul|Nina|Sam|Ruth|Leo|Clara|Ben|Ida|Max|Peter|Laura|David|Helen|Oscar|Julia|Frank|Emma".split("|"),
 kin="my sister|my brother|my mother|my father|my neighbour|my cousin|my aunt|my uncle|our teacher|the doctor|the driver|the baker|the plumber|the waiter|the conductor|the gardener|the librarian|the old man next door|the girl from the bakery|a friend of mine|his daughter|her son|their grandmother|the new neighbours|everybody|nobody|somebody".split("|"),
 thing="key|letter|umbrella|lamp|bicycle|suitcase|ticket|photograph|camera|kettle|ladder|blanket|guitar|piano|radio|notebook|map|coat|scarf|hat|clock|mirror|basket|bottle|candle|hammer|chair|table|box|book|newspaper|pencil|button|bucket|shovel|pillow|telephone|parcel|postcard|wallet|spoon|saucepan|teapot|vase|carpet|curtain|shoe|glove|ring|necklace|drum|violin|trumpet|kite|tent|boat".split("|"),
 food="soup|bread|cheese|coffee|tea|an apple|two eggs|the last slice of cake|a sandwich|some rice|the pancakes|a bowl of cherries|a glass of milk|the salad|a piece of chocolate|some honey|the potatoes|an onion|a lemon|the biscuits".split("|"),
 stuff="milk|butter|sugar|salt|pepper|flour|apples|onions|carrots|lemons|eggs|bread|rice|honey|cheese|tomatoes|potatoes|garlic|oranges|coffee|tea|soap|candles|paper|stamps|string|nails|batteries|matches".split("|"),
 col="red|blue|green|yellow|black|white|brown|grey|orange|purple|golden|silver".split("|"),
 adj="old|new|small|large|heavy|light|broken|empty|quiet|loud|strange|beautiful|expensive|cheap|warm|cold|wet|dry|dirty|clean|soft|narrow|wooden|dusty|little|enormous|simple|familiar|perfect|terrible|wonderful|ordinary".split("|"),
 feel="tired|happy|nervous|angry|surprised|hungry|proud|bored|worried|sleepy|calm|curious|disappointed|excited|lonely|relieved|embarrassed|jealous|ready|late|early|ill|busy|alone".split("|"),
 place="in the kitchen|in the garden|under the stairs|behind the door|on the roof|at the station|by the river|in the attic|on the table|next to the window|in the cellar|at the harbour|in the library|on the balcony|in the car|at the bakery|behind the church|in the park|on the beach|at the end of the street|in the hall|above the shop|between the trees|in the drawer|at the airport|in the mountains|on the ferry|outside".split("|"),
 to="to the station|to the market|to the beach|home|to school|to the harbour|upstairs|to the library|to the post office|to town|to the hospital|across the bridge|to the island|into the garden|to work|to the theatre|to the airport|over the hill|back to the hotel|to bed".split("|"),
 day="Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday".split("|"),
 when="yesterday|this morning|last night|tomorrow|on Monday|next week|in the afternoon|at six|before breakfast|after lunch|every evening|on Sundays|last summer|a week ago|in the middle of the night|at the end of March|just now|years ago|at half past eight|as soon as it stops raining|when the bell rings".split("|"),
 soon="tomorrow|on Monday|next week|in the afternoon|at six|before breakfast|after lunch|on Sunday|tonight|at the end of March|as soon as it stops raining|when the bell rings|in ten minutes|next summer".split("|"),
 past="yesterday|this morning|last night|on Monday|last week|in the afternoon|last summer|a week ago|in the middle of the night|just now|years ago|at half past eight|before breakfast|after the concert|when I was a child".split("|"),
 did="opened the window|lost the key|painted the fence|closed the shop|missed the bus|found a letter|broke the lamp|wrote a song|sold the boat|forgot the tickets|cleaned the oven|left the door open|cut the bread|called the police|repaired the roof|took the wrong train|fell asleep|told a long story|counted the money|planted a tree|carried the boxes|learned to swim|burnt the toast|drank all the coffee|started to laugh|turned off the light|sang in the shower|read the whole book".split("|"),
 do="open the window|lock the door|feed the cat|water the plants|wash the dishes|turn off the light|call your mother|bring an umbrella|close the gate|sign the letter|wait for the others|take the bus|buy some bread|clean your room|read the instructions|carry the boxes|switch off the radio|pay the bill|tell the truth|mend the fence|write it down|answer the phone|cut the grass|set the table|check the oven|return the books".split("|"),
 doing="reading the paper|waiting for the bus|making soup|looking for my glasses|learning to drive|painting the kitchen|working late|listening to the rain|playing cards|baking a cake|walking the dog|counting the stars|fixing the radio|writing a letter|cleaning the windows|talking in her sleep|dancing in the hall|packing his suitcase".split("|"),
 weather="It is raining|It is snowing|The sun is shining|The wind is getting stronger|It is getting dark|There is fog on the river|It is too hot|The storm is over|The sky is clear|It will rain|It has been cold for days|The ice is melting".split("|"),
 num="two|three|four|five|six|seven|eight|nine|ten|eleven|twelve|fifteen|twenty|thirty|forty|a hundred".split("|"), time="six|seven|half past eight|ten past nine|a quarter to four|noon|midnight|five to three|eleven o'clock|two in the morning".split("|"),
 price="two dollars|five euros|twelve pounds|a hundred dollars|nothing at all|almost nothing|three times as much|half of what I paid".split("|"),
 animal="cat|dog|horse|bird|fox|goat|spider|mouse|parrot|donkey|frog|owl|cow|squirrel|hedgehog".split("|"),
 say="said|asked|whispered|shouted|answered|muttered|repeated|explained".split("|"), adv="slowly|quickly|quietly|carefully|suddenly|probably|finally|usually|hardly ever|never|always|almost|already|still|simply|again".split("|"),
 topic="the weather|the war|the price of bread|her new job|the old bridge|their wedding|the football match|the meaning of life|his knee|the missing money|the election|last year's holiday|the neighbours|music|nothing in particular".split("|"),
 idea="a good idea|a terrible idea|the only way|a mistake|a miracle|a long story|the best part|my favourite|a secret|a waste of time|bad luck|the wrong answer|the beginning|an accident|a bargain|the end of it".split("|"),
 cause="the train was late|nobody had told me|the door was locked|it was raining|I had no money|she was asleep|the shop was closed|he did not ask|the lights went out|we ran out of petrol|the phone was dead|they had already left|I was too tired|the soup was cold".split("|"),
 part="roof|handle|wheel|lid|left side|bottom|engine|front door|third floor|back seat|top shelf|middle".split("|"), city="Vienna|Lisbon|Oslo|Dublin|Chicago|Boston|Cairo|Tokyo|Madrid|Prague|Berlin|Toronto|Naples|Glasgow".split("|"))
T = """
{Kin} {did} {past}.
{Kin} never {did}.|{Kin} {did}, and {kin2} {did2}.
{Kin} {did} because {cause}.
Because {cause}, {kin} {did}.
When {cause}, {kin} {did}.
{Who} {did}, but {who2} did not.
{Who} {did}. {Who2} did not.
I think {who} {did} {past}.
I am sure that {kin} {did}.
They say that {kin} {did}, but I don't believe it.
The {thing} is {place}.
The {adj} {thing} is still {place}.
There is a {adj} {thing} {place}.
There was a {col} {thing} {place}, and nobody knew whose it was.
There are {num} {animal}s {place}.
There is nothing {place}.|There is somebody {place}.
{Weather}.|{Weather}, so take your {thing}.
{Weather}, and {who} is still {place}.
It was a {adj}, {adj2} morning.
It was {idea}.|That is {idea}.|It was not {idea}. It was {idea2}.
What {idea_}!|How {feel} you look!
I am {feel}.|I am so {feel}.|I am not {feel}, I am {feel2}.
{Who} looks {feel}.|{Who} was {feel}, and so was {who2}.
We went {to} {past}.|We are going {to} {soon}.
{Who} is going {to} {soon}, not {soon2}.
I will be back at {time}.|The last train leaves at {time}.
The meeting is on {day}, at {time}.
Not on {day}. On {day2}.
Not the {col} one, the {col2} one.
I said the {col} {thing}, not the {col2} one.
I wanted the {thing}, not the {thing2}.
It isn't {place}. It is {place2}.
She didn't lose the {thing}. She sold it.
He doesn't live in {city}, he lives in {city2}.
It is not {who} who {did}, it is {who2}.
The {thing} is {adj}, but the {thing2} is {adj2}.
{Who} likes {food}, and {who2} likes {food2}.
I like the {col} {thing}, but I need the {adj} one.
This {thing} is mine. That one is yours.
Yours is {adj}. Mine is {adj2}.
The {part} is broken, not the {part2}.
{Do_}.|{Do_}, please.|Please {do}.|Please {do} before you go.
{Do_}!|{Do_} and {do2}.|Don't {do}.|Don't {do}, {who}.
{Do_}, or {kin} will be {feel}.
{Who}, {do}.|{Who}, please {do}.
Come here.|Go home.|Stop it.|Be careful.|Look at that!|Wait a minute.|Come in, sit down.|Give me that {thing}.
Hurry up, {who}!|Listen to me.|Try again.|Never mind.|Take it easy.|Put it back {place}.
Take the {thing} and go {to}.
First {do}, then {do2}, and then {do3}.
Before you {do}, {do2}.|If you {do}, I will {do2}.
If it rains, we will go {to}.|If {who} calls, tell her I am {place}.
If {cause}, why didn't you call me?
Could you {do}?|Would you please {do}?|Can you {do} for me?|Will you {do} {soon}?
Did {who} call?|Did you {do}?|Did {who} really say that?|Did you see the {adj} {thing}?
Is it {feel_} or {feel2}?|Is this your {thing}?|Is there any {stuff} left?|Is that {idea}?
Is the {thing} {place}?|Is it raining?|Are you {feel}?|Are you coming, or not?
Are you {doing}?|Was it the {col} one or the {col2} one?|Was {who} {place}?
Do you want {food} or {food2}?|Do you know where the {thing} is?|Do you like {topic}?
Do we need {stuff}?|Do you really think so?|Does {who} know?|Does it hurt?
Have you ever been to {city}?|Have you seen my {thing}?|Have you {feel_}?
Shall we go {to}?|Should I {do}?|Must I {do} {when}?
Where is the {thing}?|Where did you find that {adj} {thing}?|Where are you going?|Where is {who}?
What did {who} say about {topic}?|What is {place}?|What time is it?|What are you {doing_}?
What do you want?|What happened to the {thing}?|What colour is the {thing}?|What is that noise {place}?
Who {did}?|Who is there?|Who told you that {cause}?|Whose {thing} is this?
Why are you {feel}?|Why did {kin} leave?|Why is the {thing} {place}?|Why not?
How are you?|How much is the {col} {thing}?|How did you know that {cause}?|How old is {who}?
How many {animal}s are there?|How long have you been {place}?|How far is it {to}?
When does the train leave?|When did you last see the {thing}?|Which one is yours?|Which {thing} do you like best?
You {did}, didn't you?|It's {adj}, isn't it?|{Who} is {feel}, isn't she?|You don't mind, do you?
{Who} {did}? I can't believe it!|{Num} {thing}s? What for?|{Food_}? No, thank you.
We need {stuff}, {stuff2} and {stuff3}.|We need {stuff}, {stuff2}, {stuff3} and {stuff4}.
{Who}, {who2}, {who3} and {who4} are {place}.
{Who} brought {food}, {who2} brought {food2}, and I brought the {thing}.
On {day} it rained, on {day2} it snowed, and on {day3} the sun came out.
The {thing} is {col}, the {thing2} is {col2}, and the {thing3} is {col3}.
I can hear the wind, the rain, and a {animal} {place}.
He bought a {thing}, a {thing2} and a very {adj} {thing3}.
One, two, three, four.|{Num}, {num2}, {num3}.|{Num} plus {num2}?
She was {feel}, {feel2} and a little {feel3}.
Neither {who} nor {who2} knew the answer.|Both {who} and {who2} were {feel}.
Either you {do}, or I will.|Not only {who}, but also {who2} {did}.
"{Do_}," {say} {kin}.|"I am {feel}," {say} {who}.
{Who} {say}: "Where is my {thing}?"
"Where is my {thing}?" {say} {who}. "It was {place}."
"{Who2}," {say} {who}, "{do}."
"No," {say} {kin}, "it is {idea}."
"Yes," I said, "but {cause}."
My {thing}, which used to be {col}, is now {col2}.
The {thing}, I think, is {place}.
{Who}, who {did} {past}, is {place}.
The {animal}, as always, was {place}.
The man with the {thing} is {doing}.
The {thing} that {who} gave me is {adj}.
The {thing} I bought in {city} was {price}.
The {thing} on the {part} belongs to {kin}.
To be honest, I was {feel}.|Of course, {kin} {did}.|After all, it is only a {thing}.
In the end, {kin} {did}.|Suddenly, {kin} {did}.|Fortunately, {cause}.
{Past_}, {kin} {did}.|{Past_}, {who} and I went {to}.
Well, I don't know.|Oh, I see.|Oh no, not again!|Yes, of course.|No, never.|Good evening.|Good morning, {who}.
Thank you very much.|You're welcome.|I'm sorry, I didn't mean it.|See you {soon}.|Good night, and sleep well.
Hello, {who}. How was {city}?|Excuse me, is this seat taken?|Sorry I'm late. {Cause_}.
I have been {doing} all day.|{Who} is {doing}.|{Who} was {doing} when the lights went out.
We were {doing}, and {kin} was {doing2}.
I don't want {food}. I want {food2}.|I would like {food}, please.
I would like {food}, {food2}, and a glass of water, please.
It costs {price}.|I paid {price} for this {thing}.|{Price_}? That is {idea}!
The {animal} is {adj}.|The {animal} is {place} again.|Somebody should feed the {animal}.
I know {who}. I know {who2} too.|I know that you know that I know.
I thought it was {who}, but it was only the {animal}.
He {adv} talks about {topic}.|She was {adv} {feel}.|We {adv} {do}.
They talked about {topic}.|They talked about {topic} for {num} hours.
Nobody talks about {topic} any more.|Everybody {did}, even {who}.|Only {who} knows.|Even the {animal} was {feel}.
I have {num} {thing}s.|I have only one {thing}.|She has more {thing}s than {who}.
{Num} years ago, there was a {thing} {place}.
{Num} of them were {adj}, and one was {col}.
The first one was {adj}. The second one was {adj2}. The third one was {adj3}.
It is {num} degrees, and {weather_}.
The {num} o'clock train {to} is {num2} minutes late.
Page {num}, line {num2}.|Room {num} is on the {part}.
From {city} to {city2} it takes {num} hours, if you are lucky.
You can go {to}, you can {do}, or you can just stay here.
The more you {do}, the {adj_er} it gets.
As far as I know, {kin} {did}.
I would {do}, but {cause}.|I wanted to {do}, but {cause}.
{Who} asked me to {do}, so I did.
{Kin} wanted to go {to}, but {cause}, and so we stayed {place}.
What {who} needs is {food}.|What I mean is, {cause}.|All I want is {food}.
It was so {adj} that {kin} {did}.|It is too {adj} to {do}.|It is {adj} enough.
This is the {thing} I told you about.|This is the best {thing} in {city}.
Here is your {thing}.|Here it is!|There you are.|There goes my {thing}.
Let's go {to}.|Let's {do} {soon}.|Let me {do}.|Let {who} do it.
I hope you are not {feel}.|I wonder where {who} is.|I wonder why {kin} {did}.
I can't {do}, I am {doing}.|You must {do}.|You should have told me.|He might be {place}.
Tonight, the moon is {adj}, and the {animal}s are {feel}.
Nothing is as {adj} as an empty {thing}.
Every {day}, {kin} goes {to}.|Every time I {do}, the phone rings.
Once upon a time, there was a {animal} who lived {place}. One day, the {animal} was {feel}.
{Who} opened the box. Inside the box, there was a smaller box. And inside the smaller box, there was a {thing}.
I looked {place}. I looked {place2}. And then I found it {place3}.
You wanted a {thing}. Here is a {thing}. What more do you want?
Do you remember {who}? {Who} {did}.
Have you heard? {Kin_} {did}!
Where is {who}? {Who} is {place}, {doing}.
Is it the {part}? No, it is the {part2}.
I called {who}. {Who} called {who2}. And {who2} called me.
It is {time}. {Weather}. I am {feel}, and {who} is not here.
Please {do}. If you don't, {kin} will be {feel}, and I will have to {do2}.
The {thing} is {place}, the {thing2} is {place2}, but nobody knows where the {thing3} is.
We could go {to}. Or we could stay here, and {do}.
Ladies and gentlemen, the train {to} is now leaving.
Tomorrow it will be {adj} in the north, {adj2} in the south, and {adj3} everywhere else.
""".strip().split("\n")
AMP = {"idea_": "idea", "feel_": "feel", "doing_": "doing"}
def fill(t, r):
    used = {}
    def one(m):
        k = m.group(1); base = re.sub(r"[0-9]", "", k); low = base.lower().rstrip("_"); up = base[0].isupper() or (base.endswith("_") and base[0].isupper())
        if low == "adj_er" or low == "adj_er".rstrip("_"): w = r.choice("colder|warmer|louder|better|worse|easier|harder|stranger".split("|"))
        elif low == "weather" and base.startswith("weather"): w = r.choice(L["weather"]); w = w[0].lower()+w[1:]
        else:
            pool = L[low]; key = (low, re.sub(r"\D", "", k)); w = used.get(key)
            if w is None:
                have = {v for (a, _), v in used.items() if a == low}; left = [x for x in pool if x not in have] or pool; w = r.choice(left); used[key] = w
        if low == "do" and base.startswith("Do"): pass
        return w[0].upper()+w[1:] if up else w
    s = re.sub(r"\{(\w+)\}", one, t); s = re.sub(r"\ba ([aeiou])", r"an \1", s); s = re.sub(r"\bA ([aeiou])", r"An \1", s); s = s.replace("mouses", "mice").replace("What a a", "What a").replace("What the only way", "What a way").replace("What my favourite", "What fun").replace("foxs", "foxes").replace("boxs", "boxes").replace("the the", "the"); s = re.sub(r"What (an? \w+ ?\w*)!", r"What \1!", s); s = re.sub(r"your mother (will|goes|is)", r"your mother \1", s)
    return s
def make(n, seed=1):
    r = random.Random(seed); forms = [f for line in T for f in line.split("|")]; lines = [line.split("|") for line in T]; out, seen = [], set()
    while len(out) < n:
        f = r.choice(r.choice(lines)) if r.random() < .6 else r.choice(forms); s = fill(f, r)
        if r.random() < .22: g = fill(r.choice(r.choice(lines)), r); s = s+" "+g            # two that have nothing to do with each other
        if s in seen and r.random() < .98 or len(s) > 230: continue
        seen.add(s); out.append(s)
    return out
def written(root, r):
    """what this project has written itself: lines of its songs, two and two, and plain sentences of its notes"""
    import glob; S = open(root+"/radio/v2/stories.js").read(); V = []
    for q in re.findall(r"`([^`]*)`|'([^'\n]*(?:\\'[^'\n]*)*)'", S):
        for row in (q[0] or q[1]).replace("\\'", "'").split("\n"):
            p = [x.strip(" ,.") for x in row.split(" / ") if x.strip()]
            if len(p) < 2 or not all(re.fullmatch(r"[A-Za-z' ,?!:-]{8,70}", x) for x in p): continue
            for a, b in zip(p, p[1:]): V.append(a[0].upper()+a[1:]+(r.choice([", ", ". ", ", ", "; "]) if a[-1] not in "?!" else " ")+b+("" if b[-1] in "?!" else "."))
    V = [re.sub(r"([.?!]) ([a-z])", lambda m: m[1]+" "+m[2].upper(), v) for v in V]; D = []
    for f in sorted(glob.glob(root+"/docs/research/*.md")+[root+"/README.md"]):
        for line in open(f):
            if line[:1] in "|#`<" : continue
            for s in re.split(r"(?<=[.?!]) +", re.sub(r"^[-*0-9. ]+", "", line.strip())):
                if re.fullmatch(r"[A-Z][A-Za-z' ,;:-]{20,190}[.?!]", s) and len(s.split()) > 4 and not re.search(r"\b[A-Z]{2,}\b|\b[a-z]+[A-Z]", s) and not re.search(r"(?<=[a-z,] )[A-Z][a-z]", s): D.append(s)
    return sorted(set(V)), sorted(set(D))
if __name__ == "__main__":
    out = make(int(sys.argv[2]) if len(sys.argv) > 2 else 6000, int(sys.argv[3]) if len(sys.argv) > 3 else 1); V, D = written(__file__.rsplit("/experiments/", 1)[0] if "/experiments/" in __file__ else ".", random.Random(2)); print(len(V), "lines of songs,", len(D), "sentences of notes"); print("\n".join(V[::max(1, len(V)//8)]+D[::max(1, len(D)//8)])); out += V+D; json.dump(out, open(sys.argv[1], "w"), indent=0); print(len(out), "texts", sum(len(s.split()) for s in out)/len(out), "words each,", len({w for s in out for w in re.findall(r"[a-z']+", s.lower())}), "different words"); [print("  ", s) for s in out[:40]]
