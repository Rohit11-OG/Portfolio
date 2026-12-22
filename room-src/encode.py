# Turns the graded film frames into H.264 with Blender, since ffmpeg is not installed.
#   blender --background --factory-startup --python encode.py -- FRAMES_DIR OUT.mp4 [reverse]
import bpy,os,sys
A=sys.argv[sys.argv.index('--')+1:];D,OUT=A[0],A[1]
F=sorted(f for f in os.listdir(D) if f.endswith('.png'))
if 'reverse' in A:F.reverse()
S=bpy.context.scene;im=bpy.data.images.load(os.path.join(D,F[0]));w,h=im.size
S.render.resolution_x,S.render.resolution_y,S.render.resolution_percentage=w,h,100;S.render.fps=30;S.frame_start=1;S.frame_end=len(F)
S.view_settings.view_transform='Standard';S.view_settings.look='None'
e=S.sequence_editor_create();s=e.strips.new_image('film',os.path.join(D,F[0]),1,1)
for f in F[1:]:s.elements.append(f)
i=S.render.image_settings;i.media_type='VIDEO';i.file_format='FFMPEG';x=S.render.ffmpeg;x.format='MPEG4';x.codec='H264';x.constant_rate_factor='HIGH';x.ffmpeg_preset='BEST';x.gopsize=12;x.audio_codec='NONE'
S.render.filepath=OUT;S.render.use_file_extension=False;bpy.ops.render.render(animation=True);print('ENCODED',OUT)
