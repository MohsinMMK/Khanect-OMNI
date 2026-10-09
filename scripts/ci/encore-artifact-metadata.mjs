import assert from 'node:assert/strict'

// Read only the resource fields needed from the pinned Encore 1.57.5 protobuf.
// https://github.com/encoredev/encore/blob/v1.57.5/proto/encore/parser/meta/v1/meta.proto
// Other fields are skipped according to their wire type, not interpreted.
function fields(bytes) {
  let offset = 0
  const result = new Map()
  function varint() {
    let value = 0n
    for (let shift = 0n; shift < 70n; shift += 7n) {
      assert.ok(offset < bytes.length, 'Truncated metadata varint')
      const byte = bytes[offset++]
      value |= BigInt(byte & 127) << shift
      if (!(byte & 128)) return value
    }
    assert.fail('Invalid metadata varint')
  }
  while (offset < bytes.length) {
    const tag = varint()
    const field = Number(tag >> 3n)
    const wire = Number(tag & 7n)
    assert.ok(field > 0 && field < 2 ** 29, 'Invalid metadata field')
    let value
    if (wire === 0) value = varint()
    else {
      assert.ok([1, 2, 5].includes(wire), 'Unsupported metadata wire type')
      const length = wire === 2 ? Number(varint()) : wire === 1 ? 8 : 4
      assert.ok(Number.isSafeInteger(length) && length >= 0 && length <= bytes.length - offset, 'Truncated metadata field')
      value = bytes.subarray(offset, offset + length)
      offset += length
    }
    if (!result.has(field)) result.set(field, [])
    result.get(field).push(value)
  }
  return result
}

const strings = (message, field) => (message.get(field) ?? []).map(value => {
  assert.ok(Buffer.isBuffer(value), 'Expected metadata string/message')
  return value.toString('utf8')
})
const messages = (message, field) => (message.get(field) ?? []).map(value => {
  assert.ok(Buffer.isBuffer(value), 'Expected metadata message')
  return fields(value)
})
const unique = values => [...new Set(values)].sort()

export function declaredArtifactResources(bytes, hostedServices) {
  const data = fields(bytes)
  const services = messages(data, 5)
  assert.deepEqual(unique(hostedServices), unique(services.flatMap(service => strings(service, 1))), 'Expected every declared service in this monolith')
  const hosted = new Set(hostedServices)
  return {
    databases: unique(services.filter(service => hosted.has(strings(service, 1)[0])).flatMap(service => strings(service, 5))),
    secrets: unique(messages(data, 4).filter(pkg => !strings(pkg, 4)[0] || hosted.has(strings(pkg, 4)[0])).flatMap(pkg => strings(pkg, 5))),
    caches: unique(messages(data, 11).filter(cache => messages(cache, 3).some(keyspace => hosted.has(strings(keyspace, 3)[0]))).flatMap(cache => strings(cache, 1))),
    revision: strings(data, 2)[0] ?? '',
  }
}
