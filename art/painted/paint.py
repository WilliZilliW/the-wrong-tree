"""Paints the storybook look over the drawings, on this computer: `python paint.py <folder of the model>`.

The model is FLUX.2 klein 4B (black-forest-labs/FLUX.2-klein-4B, Apache-2.0). It is free, needs no account and no
graphics card, and takes about five minutes for a picture on four processor cores and 16 GB of memory. Needs torch and
diffusers. What it is asked for, and with which seed, is in `jobs.json`. The order of things:

1. `node art/painted/sheets.mjs` draws what is painted over into `sources/`.
2. This paints it into `paintings/`. A painting that is there already is not made again.
3. `python art/painted/cut.py art/painted/sources art/painted/paintings` cuts the parts out for the game."""
import gc
import json
import os
import sys
import time

import torch
from diffusers import Flux2KleinPipeline
from PIL import Image

HERE = os.path.dirname(os.path.abspath(__file__))
MODEL = sys.argv[1]
os.chdir(HERE)
os.makedirs("paintings", exist_ok=True)
jobs = [job for job in json.load(open("jobs.json")) if not os.path.exists(job["out"])]
torch.set_num_threads(int(os.environ.get("THREADS", "4")))

# The words and the picture are done one after the other, because the whole model does not fit in the memory at once.
words = Flux2KleinPipeline.from_pretrained(MODEL, transformer=None, vae=None, torch_dtype=torch.bfloat16)
with torch.no_grad():
    asked = {job["prompt"]: words.encode_prompt(job["prompt"], device="cpu")[0].clone() for job in jobs}
del words
gc.collect()

brush = Flux2KleinPipeline.from_pretrained(MODEL, text_encoder=None, tokenizer=None, torch_dtype=torch.bfloat16)
for job in jobs:
    start = time.time()
    with torch.no_grad():
        painting = brush(
            prompt_embeds=asked[job["prompt"]],
            image=[Image.open(name).convert("RGB") for name in job["images"]],
            width=job["w"],
            height=job["h"],
            num_inference_steps=4,
            guidance_scale=1.0,
            generator=torch.Generator().manual_seed(job["seed"]),
        ).images[0]
    painting.save(job["out"], quality=95, method=6)
    print(job["out"], round(time.time() - start), "s", flush=True)
