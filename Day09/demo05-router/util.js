
function success(data) {
    return {status: "success", data}
}

function error(message) {
    return {status: "error", message}
}

module.exports = { success, error }
