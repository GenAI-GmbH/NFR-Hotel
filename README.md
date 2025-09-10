# MindNav API Documentation

## Base URL
```
/mindnav
```

## Enroller Endpoints

### Create Enroller
```http
POST /enrollers
```
**Body (JSON):**
```json
{
  "fullName": "string",
  "email": "string",
  "phoneNumber": "string",
  "gender": "Male|Female",
  "englishLevel": "BEGINNER|INTERMEDIATE|FLUENT|NATIVE",
  "yearsOfExperience": 0,
  "availableForWorkAbroad": true,
  "currentIndustry": "string",
  "skills": ["string"],
  "cvUrl": "string",
  "photoUrl": "string",
  "projectsUrl": "string"
}
```

### Get All Enrollers (with filters)
```http
GET /enrollers
```
**Query Parameters:**
- `minExperience` (optional): Integer
- `englishLevel` (optional): BEGINNER|INTERMEDIATE|FLUENT|NATIVE
- `noticePeriod` (optional): String
- `expectedSalaryCurrency` (optional): String
- `submittedDateFrom` (optional): Date (YYYY-MM-DD)
- `submittedDateTo` (optional): Date (YYYY-MM-DD)
- `page` (optional): Integer (default: 0)
- `size` (optional): Integer (default: 20)

### Get Enroller by ID
```http
GET /enrollers/{id}
```

## Blog Endpoints

### Create Blog
```http
POST /blogs
```
**Body (JSON):**
```json
{
  "title": "string",
  "content": "string",
  "coverImage": "string",
  "category": "string"
}
```

### Get All Blogs
```http
GET /blogs
```

### Get Blog by ID
```http
GET /blogs/{id}
```

### Update Blog
```http
PUT /blogs/{id}
```
**Body (JSON):**
```json
{
  "title": "string",
  "content": "string",
  "coverImage": "string",
  "category": "string"
}
```

### Delete Blog
```http
DELETE /blogs/{id}
```

## Response Formats

**Enroller Object:**
```json
{
  "id": 1,
  "fullName": "John Doe",
  "email": "john@example.com",
  "phoneNumber": "+1234567890",
  "gender": "Male",
  "englishLevel": "FLUENT",
  "yearsOfExperience": 5,
  "availableForWorkAbroad": true,
  "submittedDate": "2024-01-15"
}
```

**Blog Object:**
```json
{
  "id": 1,
  "title": "Blog Title",
  "content": "Blog content...",
  "coverImage": "image-url",
  "category": "Tech",
  "createdAt": "2024-01-15T10:30:00",
  "updatedAt": "2024-01-15T10:30:00"
}
```

## Status Codes
- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error
