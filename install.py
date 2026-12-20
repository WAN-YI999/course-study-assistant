from pathlib import Path
import shutil, argparse, tempfile

src=Path(__file__).resolve().parent/'course-study-assistant'
def install(parent):
    parent=Path(parent).expanduser().resolve()
    if src in [parent,*parent.parents]: raise SystemExit('Choose a skills directory outside source')
    parent.mkdir(parents=True,exist_ok=True)
    target=parent/src.name
    files=[Path('SKILL.md')]+[Path('references')/(n+'.md') for n in ('rain','rain-quiz','cx','quiz','lab','tools')]+[Path(n+'.js') for n in ('compact','decide','guard','scan','queue')]+[Path('tests')/(n+'.js') for n in ('test','flow','queue')]+[Path('demo/index.html'),Path('edge/logic.js'),Path('edge/points.js')]
    if target.is_symlink(): raise SystemExit('Refusing symlink')
    if target.exists():
        if all((target/f).is_file() and (target/f).read_bytes()==(src/f).read_bytes() for f in files):
            print('Already installed',target);return
        raise SystemExit('Existing skill differs. Use repository in session. No overwrite.')
    with tempfile.TemporaryDirectory(dir=parent) as tmp:
        out=Path(tmp)/src.name
        for f in files:
            (out/f).parent.mkdir(parents=True,exist_ok=True)
            shutil.copyfile(src/f,out/f)
        out.rename(target)
    print('Installed',target)
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--skills-dir',required=True)
    install(parser.parse_args().skills_dir)
