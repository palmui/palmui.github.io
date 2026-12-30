export const imageColorRevealDocs = 'src задаёт изображение, title и subtitle — подпись, label — доступное имя. aspectRatio задаёт пропорции, position — кадрирование, animate управляет переходами. Нажатие закрепляет цвет, повторное нажатие сбрасывает его.'

export const posterSetup = 'Разместите файлы постеров в /art/posters/ на своём сайте или замените src своими URL.'

const imageBase = `${import.meta.env.BASE_URL}art/posters/`
export const posterImages = [
  { title: 'Fight Club', subtitle: '1999', src: `${imageBase}1.svg` },
  { title: 'Pulp Fiction', subtitle: '1994', src: `${imageBase}2.svg` },
  { title: 'Interstellar', subtitle: '2014', src: `${imageBase}3.svg` },
  { title: 'The Lord of the Rings: The Fellowship of the Ring', subtitle: '2001', src: `${imageBase}4.svg` },
  { title: 'Blade Runner 2049', subtitle: '2017', src: `${imageBase}5.svg` },
  { title: 'Dune', subtitle: '2021', src: `${imageBase}6.svg` },
  { title: 'Blade Runner', subtitle: '1982', src: `${imageBase}7.svg` },
] as const
