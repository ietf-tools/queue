
# CompletedAssignment

A finished assignment with just enough of its document to list it.

## Properties

Name | Type
------------ | -------------
`id` | number
`role` | string
`comment` | string
`rfcToBe` | [CompletedAssignmentDocument](CompletedAssignmentDocument.md)
`completedAt` | Date

## Example

```typescript
import type { CompletedAssignment } from ''

// TODO: Update the object below with actual values
const example = {
  "id": null,
  "role": null,
  "comment": null,
  "rfcToBe": null,
  "completedAt": null,
} satisfies CompletedAssignment

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as CompletedAssignment
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


