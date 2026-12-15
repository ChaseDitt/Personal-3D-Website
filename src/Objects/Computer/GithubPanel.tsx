import { useEffect, useState } from 'react'
import { SCREEN_SIZE } from './Computer'

type Repo = { id: number; name: string; description: string | null; html_url: string; stargazers_count: number; language: string | null }

function GithubPanel() {
    const [repos, setRepos] = useState<Repo[]>([])

    useEffect(() => {
        fetch('https://api.github.com/users/ChaseDitt/repos?sort=updated')
            .then((res) => res.json())
            .then(setRepos)
    }, [])

    return (
        <div style={{ width: SCREEN_SIZE.width, height: SCREEN_SIZE.height, background: '#0d1117', color: 'white', overflow: 'auto', padding: 24, fontFamily: 'sans-serif' }}>
            <h1>ChaseDitt</h1>
            {repos.map((repo) => (
                <a key={repo.id} href={repo.html_url} target="_blank" style={{ display: 'block', color: '#58a6ff', marginBottom: 16 }}>
                    <strong>{repo.name}</strong> ★ {repo.stargazers_count}
                    <div style={{ color: '#8b949e' }}>{repo.description}</div>
                </a>
            ))}
        </div>
    )
}

export default GithubPanel