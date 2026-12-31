function doGet() {
  return json_({success:true, message:'Faith API is running.', data:null});
}

// POST JSON: {action, token?, data?}. Never log request bodies.
function doPost(e) {
  let request;
  try {
    request = JSON.parse(e.postData.contents);
  } catch (_) {
    return errorResponse_('INVALID_JSON', 'Expected a JSON request.');
  }
  try {
    return json_({success:true, message:'OK', data:dispatch_(request)});
  } catch (err) {
    if (err.apiCode) return errorResponse_(err.apiCode, err.message);
    return errorResponse_('SERVER_ERROR', 'Unable to process request.');
  }
}