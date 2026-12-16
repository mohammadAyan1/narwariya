import db from "../configs/db.js";


// ========================================
// TEXT NORMALIZATION
// ========================================

const normalizeText = (text = "") => {

    return String(text)
        .toLowerCase()
        .replace(/[^\w\s]/g, " ")
        .replace(/\s+/g, " ")
        .trim();

};


// ========================================
// TOKENIZE TEXT
// ========================================

const tokenize = (text) => {

    const normalized = normalizeText(text);

    return new Set(
        normalized
            .split(" ")
            .filter(word => word.length > 1)
    );

};


// ========================================
// JACCARD SIMILARITY
// ========================================

const calculateSimilarity = (text1, text2) => {

    const words1 = tokenize(text1);

    const words2 = tokenize(text2);


    if (!words1.size && !words2.size) {

        return 100;

    }


    if (!words1.size || !words2.size) {

        return 0;

    }


    const intersection = [...words1].filter(
        word => words2.has(word)
    );


    const union = new Set([
        ...words1,
        ...words2
    ]);


    const similarity = (
        intersection.length / union.size
    ) * 100;


    return Number(similarity.toFixed(2));

};


// ========================================
// RECOMMENDATION COMPARISON
// ========================================

const compareRecommendations = (
    recommendations1,
    recommendations2
) => {

    const normalizeName = (name) => {

        return normalizeText(name)
            .replace(/\s+/g, " ");

    };


    const names1 = recommendations1.map(
        item => normalizeName(item.recommendation_name)
    );


    const names2 = recommendations2.map(
        item => normalizeName(item.recommendation_name)
    );


    const common = names1.filter(
        name => names2.includes(name)
    );


    const unique = new Set([
        ...names1,
        ...names2
    ]);


    const similarity = unique.size === 0
        ? 100
        : (new Set(common).size / unique.size) * 100;


    return {

        chatgpt_total: names1.length,

        gemini_total: names2.length,

        common_recommendations: [
            ...new Set(common)
        ],

        only_chatgpt: names1.filter(
            name => !names2.includes(name)
        ),

        only_gemini: names2.filter(
            name => !names1.includes(name)
        ),

        similarity_percentage: Number(
            similarity.toFixed(2)
        ),

        difference_percentage: Number(
            (100 - similarity).toFixed(2)
        )

    };

};


// ========================================
// GET COMPARISON
// ========================================

export const compareAIObservations = async (req, res) => {

    try {

        const { id } = req.params;


        if (
            !Number.isInteger(Number(id)) ||
            Number(id) <= 0
        ) {

            return res.status(400).json({

                success: false,

                message: "Invalid observation ID."

            });

        }


        // FETCH OBSERVATION

        const [observations] = await db.query(
            `
            SELECT *

            FROM ai_observation_runs

            WHERE id = ?
            `,
            [id]
        );


        if (!observations.length) {

            return res.status(404).json({

                success: false,

                message: "Observation not found."

            });

        }


        const observation = observations[0];


        // USER ACCESS

        if (
            req.user.role !== "ADMIN" &&
            Number(observation.user_id) !== Number(req.user.id)
        ) {

            return res.status(403).json({

                success: false,

                message: "You are not allowed to access this comparison."

            });

        }


        // FETCH BOTH AI RESPONSES

        const [platforms] = await db.query(
            `
            SELECT *

            FROM ai_observation_platform_responses

            WHERE observation_id = ?

            ORDER BY id ASC
            `,
            [id]
        );


        if (platforms.length !== 2) {

            return res.status(400).json({

                success: false,

                message: "Both AI platform responses are required."

            });

        }


        // FETCH RECOMMENDATIONS

        for (const platform of platforms) {

            const [recommendations] = await db.query(
                `
                SELECT *

                FROM ai_observation_recommendations

                WHERE platform_response_id = ?

                ORDER BY display_order ASC
                `,
                [platform.id]
            );

            platform.recommendations = recommendations;

        }


        const ai1 = platforms[0];

        const ai2 = platforms[1];


        // ========================================
        // ANSWER COMPARISON
        // ========================================

        const answerSimilarity = calculateSimilarity(

            ai1.ai_answer_summary,

            ai2.ai_answer_summary

        );


        const answerDifference = Number(
            (100 - answerSimilarity).toFixed(2)
        );


        // ========================================
        // RECOMMENDATION COMPARISON
        // ========================================

        const recommendationComparison = compareRecommendations(

            ai1.recommendations,

            ai2.recommendations

        );


        // ========================================
        // FINAL RESULT
        // ========================================

        const comparison = {

            observation_id: Number(id),

            assignment_id: observation.assignment_id,

            platforms: {

                platform_1: ai1.platform_name,

                platform_2: ai2.platform_name

            },


            answer_comparison: {

                similarity_percentage: answerSimilarity,

                difference_percentage: answerDifference

            },


            recommendation_comparison:
                recommendationComparison,


            overall_result: {

                answer_similarity: answerSimilarity,

                answer_difference: answerDifference,

                recommendation_similarity:
                    recommendationComparison.similarity_percentage,

                recommendation_difference:
                    recommendationComparison.difference_percentage

            },


            answers: {

                platform_1: ai1.ai_answer_summary,

                platform_2: ai2.ai_answer_summary

            }

        };


        return res.status(200).json({

            success: true,

            message: "AI observations compared successfully.",

            comparison

        });


    } catch (error) {

        console.error(
            "AI Observation Comparison Error:",
            error
        );


        return res.status(500).json({

            success: false,

            message: "Internal server error.",

            error: error.message

        });

    }

};