// CloudFront Function (viewer request) for the non-public staging site (D-95).
// Attach the same function to every behavior (default, /api/*, /admin/*).
//
// 1. Password: asks for a user name and password (HTTP Basic). The credential is
//    NOT stored in this repository. In the CloudFront console, replace
//    REPLACE_WITH_BASE64 with base64("user:password") before publishing, and keep
//    the value in the owner's password manager.
// 2. Static Export paths: the S3 origin does not add index.html for folders, so
//    "/en/assess/" is rewritten to "/en/assess/index.html" (trailingSlash, D-02).
//    API and admin paths are left alone.

var EXPECTED = "Basic REPLACE_WITH_BASE64";

function handler(event) {
  var request = event.request;
  var header = request.headers.authorization;
  if (!header || header.value !== EXPECTED) {
    return {
      statusCode: 401,
      statusDescription: "Unauthorized",
      headers: {
        "www-authenticate": { value: 'Basic realm="Rehavelis staging"' },
        "cache-control": { value: "no-store" },
      },
    };
  }

  var uri = request.uri;
  var backend = uri.indexOf("/api/") === 0 || uri.indexOf("/admin/") === 0;
  if (!backend) {
    if (uri.charAt(uri.length - 1) === "/") {
      request.uri = uri + "index.html";
    } else if (uri.lastIndexOf(".") < uri.lastIndexOf("/")) {
      request.uri = uri + "/index.html";
    }
  }
  return request;
}
