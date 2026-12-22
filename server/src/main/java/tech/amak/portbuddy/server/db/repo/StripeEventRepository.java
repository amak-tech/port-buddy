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

package tech.amak.portbuddy.server.db.repo;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import tech.amak.portbuddy.server.db.entity.StripeEventEntity;

public interface StripeEventRepository extends JpaRepository<StripeEventEntity, String> {
    @Modifying(flushAutomatically = true)
    @Query(value = """
        INSERT INTO admin_payment_alerts (event_id, user_id)
        SELECT p.event_id, a.id FROM admin_payments p CROSS JOIN payment_admins a
        WHERE p.event_id = :eventId
        ON CONFLICT DO NOTHING
        """, nativeQuery = true)
    void queuePaymentAlerts(@Param("eventId") String eventId);
}
