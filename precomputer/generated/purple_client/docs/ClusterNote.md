
# ClusterNote

Serialize the note for a Cluster.  Also used for a note that has never been saved, so updated_at can be null.

## Properties

Name | Type
------------ | -------------
`text` | string
`updatedAt` | Date
`updatedBy` | [BaseDatatrackerPerson](BaseDatatrackerPerson.md)

## Example

```typescript
import type { ClusterNote } from ''

// TODO: Update the object below with actual values
const example = {
  "text": null,
  "updatedAt": null,
  "updatedBy": null,
} satisfies ClusterNote

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as ClusterNote
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


