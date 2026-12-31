import { expect, test } from 'vitest'
import { checkUrl } from './safeFetch'

test.each(['http://localhost', 'http://127.0.0.1', 'http://2130706433', 'http://10.0.0.1', 'http://192.168.1.1', 'http://169.254.169.254',
  'http://[::1]', 'http://[::ffff:127.0.0.1]', 'http://printer.local', 'ftp://example.com', 'https://user:pw@example.com', 'https://example.com:8080'])(
  'blocks %s', (url) => expect(() => checkUrl(url)).toThrow())
test.each(['https://example.com', 'http://8.8.8.8'])('allows %s', (url) => expect(() => checkUrl(url)).not.toThrow())
