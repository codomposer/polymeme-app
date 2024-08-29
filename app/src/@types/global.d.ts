interface ITabMenu {
  id: number
  title: string
  href: string
}

interface IGuide {
  id: number
  title: string
  content: string
}

interface IRule {
  id: number
  title: string
  content: string
}

interface ITask {
  id: number
  title: string
  content: string
}

interface Ilog {
  id: number
  address: string
  points: string
}

interface IMarket {
  id: number
  image: string
  address: string
  title: string
  chance: number
  marketCap: string
  pot: string
  volume: string
  yes: number
  no: number
  created: string
  closed: string
}