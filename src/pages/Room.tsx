import { useEffect, useRef, useState } from 'react';
import { aboutTags, profile, stack } from '../data/profile';
import { createRoom, type RoomItem } from '../room/scene';

// What each object in the room is, in the order the menu lists them.
const ITEMS: { id: RoomItem; label: string; hint: string }[] = [
    { id: 'resume', label: 'Resume', hint: 'Framed on the wall' },
    { id: 'linkedin', label: 'LinkedIn', hint: 'Framed on the wall' },
    { id: 'github', label: 'GitHub', hint: 'Framed on the wall' },
    { id: 'projects', label: 'Projects', hint: 'On the computer' },
    { id: 'skills', label: 'Skills', hint: 'The toolbox on the floor' },
    { id: 'hobbies', label: 'Hobbies', hint: 'The bass, bike and soccer ball' },
];

const LINKS: Partial<Record<RoomItem, string>> = { resume: profile.resume, linkedin: profile.linkedin, github: profile.github };

// Open a link in a new tab the way a target="_blank" link does. window.open with feature
// flags can open a popup window instead of a tab in some browsers.
function openInNewTab(href: string) {
    const a = document.createElement('a');
    a.href = href;
    a.target = '_blank';
    a.rel = 'noopener noreferrer';
    a.click();
}

export default function Room() {
    const sceneRef = useRef<HTMLDivElement>(null);
    const [hover, setHover] = useState<{ item: RoomItem; x: number; y: number } | null>(null);
    const [panel, setPanel] = useState<'skills' | 'hobbies' | null>(null);
    const [failed, setFailed] = useState(false);
    const [menuOpen, setMenuOpen] = useState(false);
    const menuRef = useRef<HTMLDivElement>(null);
    const menuButtonRef = useRef<HTMLButtonElement>(null);

    const pick = (item: RoomItem) => {
        const link = LINKS[item];
        if (link) openInNewTab(link);
        else if (item === 'projects') window.location.hash = '#projects';
        else setPanel(item as 'skills' | 'hobbies');
    };
    const pickRef = useRef(pick);
    pickRef.current = pick;

    useEffect(() => {
        const container = sceneRef.current;
        if (!container) return;
        let dispose: (() => void) | undefined;
        let cancelled = false;
        // The paper and screen textures are drawn with the site fonts, so wait for them first.
        Promise.all([
            document.fonts.load("800 64px 'Schibsted Grotesk'"),
            document.fonts.load("500 34px 'IBM Plex Mono'"),
        ])
            .catch(() => undefined)
            .then(() => {
                if (cancelled) return;
                try {
                    dispose = createRoom(container, {
                        onPick: (item) => pickRef.current(item),
                        onHover: (item, x, y) => setHover(item ? { item, x, y } : null),
                        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
                    });
                } catch {
                    setFailed(true);
                }
            });
        return () => {
            cancelled = true;
            dispose?.();
        };
    }, []);

    useEffect(() => {
        if (!panel) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setPanel(null);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [panel]);

    // Close the menu on Escape or a press anywhere outside it.
    useEffect(() => {
        if (!menuOpen) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key !== 'Escape') return;
            setMenuOpen(false);
            menuButtonRef.current?.focus();
        };
        const onDown = (e: PointerEvent) => {
            if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
        };
        window.addEventListener('keydown', onKey);
        window.addEventListener('pointerdown', onDown);
        return () => {
            window.removeEventListener('keydown', onKey);
            window.removeEventListener('pointerdown', onDown);
        };
    }, [menuOpen]);

    const hovered = hover && ITEMS.find((i) => i.id === hover.item);

    return (
        <section className='room-page' aria-labelledby='room-title'>
            <h1 id='room-title' className='sr-only'>Joel's room</h1>
            {failed && <p className='room-failed'>This browser can't show the 3D room, but everything in it is in the menu.</p>}
            <div className='room-scene' ref={sceneRef} aria-hidden='true'>
                {hovered && (
                    <span className='room-tooltip' style={{ left: hover.x, top: hover.y }}>{hovered.label}</span>
                )}
            </div>

            <div className='room-menu' ref={menuRef}>
                <button
                    ref={menuButtonRef}
                    type='button'
                    className='room-menu-button'
                    aria-expanded={menuOpen}
                    aria-controls='room-menu-list'
                    aria-label='Things in the room'
                    onClick={() => setMenuOpen((open) => !open)}
                >
                    <span className='room-burger' aria-hidden='true' data-open={menuOpen} />
                </button>
                {menuOpen && (
                    <ul id='room-menu-list' className='room-menu-list'>
                        {ITEMS.map((i, n) => {
                            const content = (
                                <>
                                    <span className='room-menu-label'>{i.label}</span>
                                    <span className='room-menu-hint'>{i.hint}</span>
                                </>
                            );
                            const href = LINKS[i.id];
                            return (
                                <li key={i.id}>
                                    {href ? (
                                        <a className='room-menu-item' href={href} target='_blank' rel='noopener noreferrer' autoFocus={n === 0} onClick={() => setMenuOpen(false)}>
                                            {content}
                                        </a>
                                    ) : (
                                        <button
                                            type='button'
                                            className='room-menu-item'
                                            autoFocus={n === 0}
                                            onClick={() => {
                                                setMenuOpen(false);
                                                pick(i.id);
                                            }}
                                        >
                                            {content}
                                        </button>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                )}
            </div>
            <p className='room-hint'>Drag to look around. Click something in the room.</p>

            {panel && (
                <div className='room-panel-backdrop' onClick={() => setPanel(null)}>
                    <div className='room-panel' role='dialog' aria-modal='true' aria-labelledby='room-panel-title' onClick={(e) => e.stopPropagation()}>
                        <div className='room-panel-head'>
                            <h2 id='room-panel-title'>{panel === 'skills' ? 'Tech Stack' : 'Off the Clock'}</h2>
                            <button type='button' className='room-close' onClick={() => setPanel(null)} aria-label='Close' autoFocus>×</button>
                        </div>
                        {panel === 'skills' ? (
                            <div className='room-panel-groups'>
                                {stack.map((g) => (
                                    <div key={g.group}>
                                        <h3>{g.group}</h3>
                                        <ul className='stack-items'>
                                            {g.items.map((item) => <li key={item}>{item}</li>)}
                                        </ul>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <ul className='stack-items'>
                                {aboutTags.map((t) => <li key={t}>{t}</li>)}
                            </ul>
                        )}
                    </div>
                </div>
            )}
        </section>
    );
}
