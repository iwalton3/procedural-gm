import fs from 'node:fs'; import { speak } from '../../radio/v2/spoken.js';
const Q=`Is there paint on your nose? Did you leave the door open? I think so, but I'm not sure.
Where is my coat? What time is the last train? Who left the light on?
Are you coming home for dinner? No, not today, but thank you.
When the rain stops, we can open the window. Until then, sit down and wait.
I've got a bag, a book, a map, and a cup of tea. Is that all right?
Oh no, not again! Come here, quick! The kitchen is on the wrong side!
Why did you call me? You never call me in the morning.
If you want to stay, you can stay. If you want to go, there's the door.
Can you hear the sea? Can you hear the wind, or is it only the radio?
Good morning, doctor. How are you today? I slept well, thank you.
The old man on the corner, the one with the dog, never says a word.
She said yes! After all the years, she said yes!
How many stairs are there, and who counted them? I counted ninety six.
Do you know my brother? He's the tall one, with the blue hat.
First the milk, then the sugar, and then the flour. Now wait an hour.
What a night! What a beautiful, beautiful night!
You're late, but that's all right. Did you bring the letters?
Was it the cat, the wind, or somebody on the stairs?
I waited at the station, and I waited at the gate, but nobody came.
Whose shoes are they? They are not mine, and they are not yours.
Don't open that window! The bird is still in the room!
Well, I don't know. Maybe we should ask your mother.
Is it raining? Is it cold? Do I need a coat, or not?
In the morning, when the street is still empty, I walk down to the harbour.
Which one is yours, the red one or the green one?
Some people sing, some people dance, and some people only watch.
Would you like a cup of tea? There's milk, but there's no sugar.
Stop! Look at the floor! Who did that?
The train to the coast, on platform nine, is ten minutes late.
Tell me, are you happy here? I think you are.
Where did you find that old photograph? Was it under the stairs?
It's a small house, but it's warm, and it has a garden.
My aunt, who never sleeps, writes a letter every night.
Have you ever seen the snow fall on the sea?
Yes, I know, I know. You told me yesterday, and the day before.
Listen! That's the last bus. Can we still catch it?
Everything is ready, isn't it? Everything but the cake.
On Monday it rained, on Tuesday it rained, and on Sunday the sun came out.
Why not? It's only water, and we've got all day.
Thank you for coming, good night, and mind the step!`.split('\n');
const bad=new Set(),known=[]; for(const l of Q){const w=l.replace(/[.,!?]/g,'').split(' '); const b=w.filter(x=>!speak(x,true)); b.forEach(x=>bad.add(x)); known.push(b.length?null:l);} console.log(known.filter(Boolean).length,[...bad].join(' '));
fs.writeFileSync(process.argv[2],JSON.stringify(known.filter(Boolean)));
