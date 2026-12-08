# AudioPlayer

[Demo](https://palmui.github.io/#audio-player) · [Audio engine](https://github.com/Shelamkoff/audio) · [Vanilla adapter](https://github.com/palmui/media) · [Vue adapter](https://github.com/palmui/vue/tree/main/packages/media)

Install the independent Audio engine and import `@shelamkoff/audio/styles.css` followed by `@palmui/media/audio-player.css`. Use `mountPalmAudioPlayer(holder, player, mountAudioPlayer, options)` or Vue's `usePalmAudioPlayer`. Options include compact, standard and playlist layouts and waveform/progress timelines. The adapter owns the view only; the consumer owns the player, source URLs and waveform bindings. Destroy views before destroying the player. The gallery generates its own short PCM test signals without network media.
