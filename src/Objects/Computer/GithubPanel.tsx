// Basic imports
import { useEffect, useState } from 'react'

// File imports
import './GithubPanel.css'
import { SCREEN_SIZE } from './Computer'

// Set the type for a github repo for structural integrity
type Repo = { id: number; name: string; description: string | null; html_url: string; stargazers_count: number; language: string | null; fork: boolean }

// Variables that are true constants
const USERNAME = 'ChaseDitt'
const HIDDEN = [USERNAME, 'some-old-experiment']

// Logos for specific repos. The key is the exact repo name on GitHub, the value is a file in public/images
const REPO_LOGOS: Record<string, string> = {
    'Personal-3D-Website': 'momo-logo.png',
    'runomicon': 'runelite-logo.png'
}

// Make a request to github to get my public repos. Repos in HIDDEN will be removed
let reposRequest: Promise<Repo[]> | null = null
function loadRepos() {
    reposRequest ??= fetch(`https://api.github.com/users/${USERNAME}/repos?sort=updated`)
        .then((res) => {
            if (!res.ok) throw new Error(`GitHub answered ${res.status}`)
            return res.json() as Promise<Repo[]>
        })
        .then((repos) => repos.filter((repo) => !repo.fork))
        .then((repos) => repos.filter((repo) => !repo.fork && !HIDDEN.includes(repo.name)))
    return reposRequest
}

function GithubPanel() {
    const [repos, setRepos] = useState<Repo[]>([])

    useEffect(() => {
        loadRepos().then(setRepos, () => {})
    }, [])

       return (
        <div className="panel" style={SCREEN_SIZE}> {/* Get screensize from the computer so it will always match */}
            <aside className="about">
                <img className="avatar" src={`https://github.com/${USERNAME}.png`} alt="Profile picture" />
                <h1>Chase</h1>
                <p>Some stuff Im working on.</p>
                <a href={`https://github.com/${USERNAME}`} target="_blank" rel="noreferrer">@{USERNAME} on GitHub</a>
                <a href={`https://www.linkedin.com/in/chase-dittmer/`} target="_blank" rel="noreferrer">@{'chase-dittmer'} on LinkedIn</a>
            </aside>

            <main className="repos">
                {/* Work experience, spans both columns */}
                <div className="card card-wide">
                    <img
                        className="card-logo"
                        src={`${import.meta.env.BASE_URL}images/clientcircle.png`}
                        alt="ClientCircle logo"
                        onError={(e) => { e.currentTarget.hidden = true }} // Hide the logo instead of showing a broken image if the file is missing
                    />
                    <div>
                        <h2>Software Engineer at ClientCircle</h2>
                        <p className="card-dates">June 2024 – Present</p>
                        <p>
                            I build and maintain the CRM integrations, automated customer journeys and GraphQL APIs
                            behind our Ruby on Rails platform. I also tune MySQL, debug production issues, help move
                            older pages to React and TypeScript, and built an internal Electron app for our engineering team.
                        </p>
                    </div>
                </div>

                {/* Reference to my game I am working on */}
                <div className="card">
                    <img
                        className="card-logo"
                        src={`${import.meta.env.BASE_URL}images/godot-logo.png`}
                        alt="My Game logo"
                        onError={(e) => { e.currentTarget.hidden = true }} // Hide the logo instead of showing a broken image if the file is missing
                    />
                    <div>
                        <h2>Godot Game</h2>
                        <p className="card-dates">In Development</p>
                        <p>
                            I am currently working on a game using Godot and GDScript. It is a story driven game that I work on in my free time as I am passionate about game development.
                        </p>
                    </div>
                </div>

                {repos.map((repo) => (
                    <a key={repo.id} className="card" href={repo.html_url} target="_blank" rel="noreferrer">
                        {REPO_LOGOS[repo.name] && (
                            <img
                                className="card-logo"
                                src={`${import.meta.env.BASE_URL}images/${REPO_LOGOS[repo.name]}`}
                                alt={`${repo.name} logo`}
                                onError={(e) => { e.currentTarget.hidden = true }}
                            />
                        )}
                        <h2>{repo.name}</h2>
                        <p>{repo.description ?? 'No description yet.'}</p>
                        <div className="card-footer">
                            <span>{repo.language ?? ''}</span>
                            <span>★ {repo.stargazers_count}</span>
                        </div>
                    </a>
                ))}
            </main>
        </div>
    )
}

export default GithubPanel