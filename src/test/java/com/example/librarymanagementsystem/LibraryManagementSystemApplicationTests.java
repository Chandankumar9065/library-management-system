package com.example.librarymanagementsystem;

import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.BeforeEach;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockHttpSession;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.context.WebApplicationContext;
import org.springframework.test.web.servlet.MockMvc;

import static org.springframework.http.MediaType.APPLICATION_JSON;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
class LibraryManagementSystemApplicationTests {

	@Autowired
	private WebApplicationContext webApplicationContext;

	private MockMvc mockMvc;

	@BeforeEach
	void setUpMockMvc() {
		mockMvc = MockMvcBuilders.webAppContextSetup(webApplicationContext).build();
	}

	@Test
	void contextLoads() {
	}

	@Test
	void apiRejectsUnauthenticatedReads() throws Exception {
		mockMvc.perform(get("/api/books"))
				.andExpect(status().isUnauthorized());
	}

	@Test
	void studentSessionCannotMutateLibraryRecords() throws Exception {
		MockHttpSession session = new MockHttpSession();
		session.setAttribute("authenticatedUsername", "student@example.com");
		session.setAttribute("authenticatedRole", "student");

		mockMvc.perform(post("/api/books")
						.session(session)
						.contentType(APPLICATION_JSON)
						.content("{}"))
				.andExpect(status().isForbidden());
	}
}
