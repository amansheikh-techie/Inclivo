from pydantic import AliasChoices, BaseModel, Field


class ChatRequest(BaseModel):
    message: str = Field(..., min_length=1, max_length=2000)
    lang: str = "en"


class ChatResponse(BaseModel):
    reply: str


class DescribeImageResponse(BaseModel):
    description: str


class OcrResponse(BaseModel):
    text: str
    summary: str


class SimplifyRequest(BaseModel):
    text: str = Field(..., min_length=1, max_length=2000)
    lang: str = Field(default="en", validation_alias=AliasChoices("lang", "language"))


class SimplifyResponse(BaseModel):
    simplified: str

