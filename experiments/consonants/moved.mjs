// MOVES='{"low":[3000,4000]}' node --import ./listening/moved.mjs --import ./experiments/consonants/moved.mjs <ours.mjs, sing.mjs ...>   the mouth moved by listening/moved.mjs in any tool that sings, for counting what the clips have: hear it with heard-well.py or heard.py
import { moving } from '../../listening/moved.mjs'; globalThis.MOVED = await moving(JSON.parse(process.env.MOVES ?? '{}'));
