export default class Scrap {
  make = async (url) => {
    const result = await fetch(url)

    return result.text()
  }

  parse = (html, regex) => {
    let m

    while ((m = regex.exec(html)) !== null) {
      if (m.index === regex.lastIndex) {
        regex.lastIndex++
      }
    }

    return m
  }

  extractBetweenStrings = (html, startString, endString) => {
    const regex = new RegExp(`${startString}(.*?)${endString}`, 'gs')
    const matches = [...html.matchAll(regex)].map(match => match[1].trim())
    return matches
  }
}
