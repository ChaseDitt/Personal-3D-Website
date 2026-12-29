import Dialogue from 'react-npc-dialogue';

type RobotDialogueProps = {
    onComplete: () => void
}

// Add new lines to click through. There are different effects on the react-npc-dialouge repo
export function RobotDialogue({ onComplete }: RobotDialogueProps) {
    const exampleText = [
        'No AI generated models or animations are used in the creation of this site.',
        'AI tooling for code creation is utilized, but design and implementation is done by hand.'
    ];

    return (
        <Dialogue
            text={exampleText}
            commandDelimiter="$"
            typeSpeed={50}
            confirmKeys={{ enter: '' }}
            width={320}
            onComplete={onComplete}
        />
    )
}