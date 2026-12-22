/*
 * Licensed under the Apache License, Version 2.0 (the "License");
 * you may not use this file except in compliance with the License.
 * You may obtain a copy of the License at
 *
 *     http://www.apache.org/licenses/LICENSE-2.0
 *
 * Unless required by applicable law or agreed to in writing, software
 * distributed under the License is distributed on an "AS IS" BASIS,
 * WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
 * See the License for the specific language governing permissions and
 * limitations under the License.
 */

package tech.amak.portbuddy.server.tunnel;

import java.time.OffsetDateTime;
import java.util.UUID;

import org.springframework.dao.DataAccessException;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Component;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;

@Slf4j
@Component
@RequiredArgsConstructor
public class TunnelActivation {

    private final JdbcTemplate jdbc;

    /**
     * Record the earliest observed HTTP success even when two sessions finish out of order.
     * No request data leaves the tunnel service.
     */
    @Async
    public void recordSuccess(final UUID tunnelId, final OffsetDateTime timestamp) {
        try {
            jdbc.update("""
                UPDATE tunnels SET first_http_success_at = ?
                WHERE id = ? AND (first_http_success_at IS NULL OR first_http_success_at > ?)
                """, timestamp, tunnelId, timestamp);
        } catch (final DataAccessException e) {
            log.warn("Could not record HTTP tunnel activation", e);
        }
    }
}
