
# ClusterNoteRequest

Serialize the note for a Cluster.  Also used for a note that has never been saved, so updated_at can be null.

## Properties

Name | Type
------------ | -------------
`text` | string

## Example

```typescript
import type { ClusterNoteRequest } from ''

// TODO: Update the object below with actual values
const example = {
  "text": null,
} satisfies ClusterNoteRequest

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as ClusterNoteRequest
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


