import type { TreeLoadContext } from '@palmui/navigation'
import type { PlaygroundValues } from './types'
import type { TimelineEvent, TimelineLabels } from '../ui/timeline.types'
import type { TreeNode, TreeViewLabels } from '../ui/tree-view.types'

export function timelineExample(t: (text: string) => string): TimelineEvent[] {
  return [
    { id: 'brief', title: t('Бриф согласован'), date: '2026-11-16T09:30:00Z', actor: 'Анна Белова',
      status: 'complete', description: t('Зафиксировали цели и состав релиза.') },
    { id: 'design', title: t('Проверка макетов'), date: '2026-11-17T13:45:00Z', actor: 'Илья Орлов',
      status: 'current', description: t('На проверку отправлены три экрана.'), details: t('Команда проверяет адаптивность.') },
    { id: 'release', title: t('Публикация релиза'), date: '2026-11-17T16:00:00Z', actor: 'Мария Волкова',
      status: 'upcoming', description: t('После согласования макетов.') },
  ]
}
export function treeExample(t: (text: string) => string): TreeNode[] {
  return [
    { id: 'docs', label: t('Документация'), children: [
      { id: 'intro', label: t('Введение') },
      { id: 'integration', label: t('Интеграция') },
    ] },
    { id: 'design-system', label: t('Дизайн-система'), children: [
      { id: 'tokens', label: t('Токены'), description: t('Цвет, типографика и отступы') },
      { id: 'components', label: t('Компоненты') },
    ] },
    { id: 'release-notes', label: t('История изменений') },
    { id: 'archive', label: t('Архив'), disabled: true },
  ]
}
export function timelineExampleLabels(t: (text: string) => string): TimelineLabels {
  return { empty: t('Событий пока нет'), loading: t('Загрузка событий'), loadMore: t('Показать ещё'),
    complete: t('Завершено'), current: t('Текущий этап'), upcoming: t('Предстоит'), error: t('Ошибка') }
}
export function treeExampleLabels(t: (text: string) => string): TreeViewLabels {
  return { search: t('Поиск по дереву'), empty: t('В дереве пока ничего нет'), noResults: t('Ничего не найдено'),
    loading: t('Загрузка элементов'), loadError: t('Не удалось загрузить элементы'), retry: t('Повторить попытку') }
}

/** Identical fixture data for Vue, Vanilla and the copied examples. */
function baseTreeDemo(values: PlaygroundValues, t: (text:string)=>string): TreeNode[] {
  if (values.empty === true) return []
  const items = treeExample(t)
  if (values.lazyLoad === true) items.push({id:'remote',label:t('Дополнительные файлы'),hasChildren:true})
  return items
}
export function treeDemoNodes(values: PlaygroundValues, t: (text:string)=>string): TreeNode[] {
  const items=baseTreeDemo(values,t)
  if(values.virtualized===true&&values.empty!==true) {
    for(let i=0;i<250;i++) items.push({id:'file-'+i,label:t('Файл')+' '+(i+1)})
  }
  return items
}
export function treeDemoNodesSource(values: PlaygroundValues, t: (text:string)=>string) {
  const base=JSON.stringify(baseTreeDemo(values,t),null,2)
  return values.virtualized===true&&values.empty!==true
    ? `[...${base}, ...Array.from({length:250}, (_,i) => ({id:'file-'+i,label:${JSON.stringify(t('Файл'))}+' '+(i+1)}))]`
    : base
}
function remoteTreeNodes(t:(text:string)=>string):TreeNode[] {
  return [{id:'remote-guide',label:t('Руководство')},{id:'remote-examples',label:t('Примеры')}]
}
export function createTreeDemoLoader(t:(text:string)=>string) {
  const children=remoteTreeNodes(t)
  return (_:TreeNode,{signal}:TreeLoadContext):Promise<readonly TreeNode[]>=>new Promise((resolve,reject)=>{
    if(signal.aborted){reject(new DOMException('Aborted','AbortError'));return}
    const abort=()=>{clearTimeout(timer);reject(new DOMException('Aborted','AbortError'))}
    const timer=setTimeout(()=>{signal.removeEventListener('abort',abort);resolve(children)},250)
    signal.addEventListener('abort',abort,{once:true})
  })
}
export function treeDemoLoaderSource(t:(text:string)=>string,typed=false) {
  return [
    'const loadChildren = (_'+(typed?': TreeNode':'')+', {signal}'+(typed?': TreeLoadContext':'')+') => new Promise'+(typed?'<readonly TreeNode[]>':'')+'((resolve,reject) => {',
    "  if (signal.aborted) { reject(new DOMException('Aborted','AbortError')); return }",
    "  const abort = () => { clearTimeout(timer); reject(new DOMException('Aborted','AbortError')) }",
    "  const timer = setTimeout(() => { signal.removeEventListener('abort',abort); resolve("+JSON.stringify(remoteTreeNodes(t))+") },250)",
    "  signal.addEventListener('abort',abort,{once:true})",
    '})',
  ].join('\n')
}
