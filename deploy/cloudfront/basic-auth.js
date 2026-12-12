// CloudFront Function (viewer request) for the non-public staging site (D-95).
// The CDK stack (deploy/cdk, D-96) attaches it to every behavior (default,
// /api/*, /admin/*).
//
// 1. Password: asks for a user name and password (HTTP Basic). The credential is
//    NOT stored in this repository. At deploy time the stack puts "user:password"
//    from the generated secret rehavelis/staging/site-password in place of the
//    placeholder below.
// 2. Static Export paths: the S3 origin does not add index.html for folders, so
//    "/en/assess/" is rewritten to "/en/assess/index.html" (trailingSlash, D-02).
//    API and admin paths are left alone.

var EXPECTED = "REPLACE_WITH_CREDENTIAL";

function given(header) {
  if (!header || header.value.indexOf("Basic ") !== 0) {
    return "";
  }
  return Buffer.from(header.value.slice(6), "base64").toString("utf8");
}

function handler(event) {
  var request = event.request;
  if (given(request.headers.authorization) !== EXPECTED) {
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
