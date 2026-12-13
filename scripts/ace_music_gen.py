import sys, time, torch
torch.set_num_threads(4)
from acestep.handler import AceStepHandler
from acestep.inference import GenerationParams, GenerationConfig, generate_music
t0=time.time()
h=AceStepHandler()
print(h.initialize_service(project_root="/home/user/ace/repo", config_path="acestep-v15-turbo", device="cpu"), flush=True)
print("init s", time.time()-t0, flush=True)
seed=int(sys.argv[2]) if len(sys.argv)>2 else 42
p=GenerationParams(caption=sys.argv[1], lyrics="[Instrumental]", instrumental=True, bpm=133, keyscale="C Major", timesignature="4", duration=int(sys.argv[3]) if len(sys.argv)>3 else 12, inference_steps=8, seed=seed, thinking=False, use_cot_metas=False, use_cot_caption=False, use_cot_language=False)
c=GenerationConfig(batch_size=1, audio_format="wav", use_random_seed=False, seeds=[seed]) if 'seeds' in GenerationConfig.__dataclass_fields__ else GenerationConfig(batch_size=1, audio_format="wav")
import gc
_orig=h._decode_generate_music_pred_latents
def _dec(*a,**k):
    for n in ("model","text_encoder"):
        m=getattr(h,n,None)
        if m is not None and hasattr(m,"to"):
            try: m.to("meta")
            except Exception as e: print("meta fail",n,e)
    gc.collect(); print("freed models for decode", flush=True)
    return _orig(*a,**k)
h._decode_generate_music_pred_latents=_dec
_td=h.tiled_decode
h.tiled_decode=lambda lat,chunk_size=None,overlap=64,*a,**k: _td(lat,64,16,*a,**k)
t1=time.time()
r=generate_music(h, None, p, c, save_dir=sys.argv[4] if len(sys.argv)>4 else "/home/user/ace/out")
print("gen s", time.time()-t1, r.success, r.error, [a.get('path') for a in (r.audios or [])], flush=True)
