import axios from "axios";
import { API_BASE_URL } from "../common/constants";

function frameToken(token) {
  return token.startsWith("Bearer ") ? token : `Bearer ${token}`;
}

function frameResponse(
  reqStatus = 0,
  reqPayLoad = "Invalid request. Please try again later.",
) {
  return { status: reqStatus, payLoad: reqPayLoad };
}

export async function signUpApi(
  firstName,
  lastName,
  username,
  phone,
  emailId,
  password,
) {
  let response = frameResponse();
  try {
    const url = `${API_BASE_URL}/user/signup`;
    const apiResponse = await axios.post(url, {
      firstName,
      lastName,
      username,
      phone,
      emailId,
      password,
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (error) {
    if (error.response) {
      response = frameResponse(0, error.response.data.message);
    }
    console.error(error.message);
  } finally {
    return response;
  }
}

export async function loginApi(username, password) {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/login`;
    const apiResponse = await axios.post(url, { username, password });

    if (apiResponse.status === 200) {
      response = frameResponse(1, {
        token: apiResponse.headers.authorization,
        username: apiResponse.data.username,
      });
    }
  } catch (error) {
    if (error.response) {
      const errorData = error.response.data;
      const errorMessage =
        typeof errorData === "string" ? errorData : errorData.message;
      response = frameResponse(0, errorMessage);
    } else {
      console.error(error.message);
    }
  }

  return response;
}

export async function resetEmailLinkApi(emailId) {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/reset/${emailId}`;
    const apiResponse = await axios.get(url);

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(0, err.response.data.message);
    }
    console.error(err.message);
  } finally {
    return response;
  }
}

export async function resetPasswordApi(token, password) {
  let response = frameResponse();

  try {
    const url = "/backend-api/user/reset";
    const apiResponse = await axios.post(url, null, {
      params: { newPassword: password },
      headers: { Authorization: frameToken(token) },
    });

    if (apiResponse.status === 200) {
      response = frameResponse(1);
    }
  } catch (err) {
    if (err.response) {
      response = frameResponse(0, err.response.data.message);
    } else {
      console.error(err.message);
    }
  }

  return response;
}

export async function verifyEmailApi(token) {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/user/verify/email`;
    const headers = { Authorization: frameToken(token) };
    const apiResponse = await axios.get(url, { headers });

    if (apiResponse.status === 200) {
      response = frameResponse(1, apiResponse.data);
    }
  } catch (error) {
    if (error.response) {
      const errorData = error.response.data;
      const errorMessage =
        typeof errorData === "string" ? errorData : errorData.message;
      response = frameResponse(0, errorMessage);
    } else {
      console.error(error.message);
    }
  } finally {
    return response;
  }
}
export async function loginApi(username, password) {
  try {
    const url = `${API_BASE_URL}/user/login`;
    const apiResponse = await axios.post(url, { username, password });

    if (apiResponse.status === 200) {
      const authorization = apiResponse.headers.authorization;
      const token = authorization?.replace(/^Bearer\s+/i, "");
      return frameResponse(1, { ...apiResponse.data, token });
    }

    return frameResponse();
  } catch (error) {
    if (error.response) {
      const errorData = error.response.data;
      const errorMessage =
        typeof errorData === "string" ? errorData : errorData.message;
      return frameResponse(0, errorMessage);
    }

    console.error(error.message);
    return frameResponse();
  }
}
export const getHistoryWeatherDataApi = async (token) => {
  let response = frameResponse();

  try {
    const url = `${API_BASE_URL}/weathers`;
    const headers = { Authorization: frameToken(token) };
    const apiResponse = await axios.get(url, { headers });

    if (apiResponse.status === 200) {
      response = frameResponse(1, apiResponse.data);
    }
  } catch (error) {
    if (error.response) {
      response = frameResponse(0, error.response.data?.message);
    }
    console.log(error.message);
  }

  return response;
};
