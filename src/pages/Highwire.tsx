// The Highwire game lives as its own static page in public/highwire/ (copied
// there by the game's publish_github.py). This tab shows it full-width.
export default function Highwire() {
    return (
        <section className='game-page' aria-labelledby='game-title'>
            <div className='game-bar'>
                <h1 id='game-title'>Highwire</h1>
                <p>A daily word game: find the word that sits between two others.</p>
                <a className='game-full' href='/highwire/' target='_blank' rel='noopener noreferrer'>Open full screen ↗</a>
            </div>
            <iframe
                className='game-frame'
                src='/highwire/index.html'
                title='Highwire, a daily word game'
                allow='clipboard-write'
            />
        </section>
    );
}
