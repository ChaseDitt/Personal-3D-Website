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
            </aside>

            <main className="repos">
                {/*TODO, add work description here in its own card so I can show that off without relying on a repo */}
                <div className="card">
                    <h2>Work Description</h2>
                    <p>Some description of my work that is not tied to a specific GitHub repo.</p>
                </div>

                {repos.map((repo) => (
                    <a key={repo.id} className="card" href={repo.html_url} target="_blank" rel="noreferrer">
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