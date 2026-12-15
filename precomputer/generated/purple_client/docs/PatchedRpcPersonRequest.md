
# PatchedRpcPersonRequest

Serialize an RpcPerson  To avoid datatracker API calls, use the `name_map` parameter to pass a dict mapping datatracker Person ID to name (designed for use with the `get_persons()` API endpoint).

## Properties

Name | Type
------------ | -------------
`hoursPerWeek` | number
`isActive` | boolean

## Example

```typescript
import type { PatchedRpcPersonRequest } from ''

// TODO: Update the object below with actual values
const example = {
  "hoursPerWeek": null,
  "isActive": null,
} satisfies PatchedRpcPersonRequest

console.log(example)

// Convert the instance to a JSON string
const exampleJSON: string = JSON.stringify(example)
console.log(exampleJSON)

// Parse the JSON string back to an object
const exampleParsed = JSON.parse(exampleJSON) as PatchedRpcPersonRequest
console.log(exampleParsed)
```

[[Back to top]](#) [[Back to API list]](../README.md#api-endpoints) [[Back to Model list]](../README.md#models) [[Back to README]](../README.md)


